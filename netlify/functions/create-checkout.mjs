import Stripe from 'stripe';
import { catalog, directPriceCents, findCatalogItem, formatMoney, maxQuantity, priceLookupKey, shippingQuote, storeConfig } from '../../lib/store-catalog.mjs';
import { availableStripeQuantity } from '../../lib/stripe-inventory.mjs';
import { checkoutAttribution } from '../../lib/funnel.mjs';
import { funnelService } from '../../lib/funnel-runtime.mjs';
import { preorderForCart, openPreorderCheckout } from '../../lib/preorders.mjs';
import { preorderInventory } from '../../lib/preorder-runtime.mjs';

export const config = {
  rateLimit: { windowSize: 60, windowLimit: 20, aggregateBy: ['ip'] }
};

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
});

export function isAllowedCheckoutOrigin(value) {
  try {
    const url = new URL(value);
    const local = (url.hostname === 'localhost' || url.hostname === '127.0.0.1') && url.protocol === 'http:';
    const production = ['discontinuedclub.com', 'www.discontinuedclub.com', 'discontinuedclub.netlify.app'].includes(url.hostname) && url.protocol === 'https:';
    const deployPreview = url.hostname.endsWith('--discontinuedclub.netlify.app') && url.protocol === 'https:';
    return local || production || deployPreview;
  } catch {
    return false;
  }
}

export function checkoutLineItem(priceId, quantity) {
  // Shipping is fixed for this session; cart edits must get a fresh server quote.
  return {
    price: priceId,
    quantity
  };
}

function validatedCart(payload) {
  if (!payload || !Array.isArray(payload.items)) throw new Error('Your cart could not be read.');
  if (!payload.items.length) throw new Error('Your cart is empty.');
  if (payload.items.length > storeConfig.maxCartLines) throw new Error('This cart has too many different items.');

  const seen = new Set();
  return payload.items.map((line) => {
    const item = findCatalogItem(line.id);
    const quantity = Number(line.quantity);
    if (!item || seen.has(item.id)) throw new Error('One of the products is no longer available.');
    if (item.directCheckoutEnabled === false) throw new Error('This product is available through its eBay listing only.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity(item)) throw new Error(`The available quantity changed for ${item.name}.`);
    seen.add(item.id);
    return { item, quantity };
  });
}

function checkoutOrigin(request) {
  const requestOrigin = request.headers.get('origin');
  if (isAllowedCheckoutOrigin(requestOrigin)) return new URL(requestOrigin).origin;
  const requestUrl = new URL(request.url);
  const requestHost = requestUrl.hostname;
  const allowedRequestHost = requestHost === 'discontinuedclub.com'
    || requestHost === 'discontinuedclub.netlify.app'
    || requestHost.endsWith('--discontinuedclub.netlify.app')
    || requestHost === 'localhost'
    || requestHost === '127.0.0.1';
  if (allowedRequestHost) return requestUrl.origin;

  const configured = process.env.PUBLIC_SITE_URL || process.env.URL;
  if (configured) return configured.replace(/\/$/, '');
  return 'https://discontinuedclub.com';
}

export default async (request, context) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!isAllowedCheckoutOrigin(request.headers.get('origin'))) return json({ error: 'Checkout requests must come from Discontinued Club.' }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return json({ error: 'Checkout requests must use JSON.' }, 415);
  if (process.env.STRIPE_CHECKOUT_ENABLED !== 'true') {
    return json({ error: 'Direct checkout is not available yet. Please use the matching eBay listing.' }, 503);
  }
  if (!process.env.STRIPE_SECRET_KEY) return json({ error: 'Stripe checkout has not been connected yet.' }, 503);

  try {
    const rawBody = await request.text();
    if (rawBody.length > 25000) return json({ error: 'Cart request is too large.' }, 413);
    const payload = JSON.parse(rawBody);
    const lines = validatedCart(payload);
    const preorder = preorderForCart(lines);
    const attribution = checkoutAttribution(payload.analytics);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const lookupKeys = lines.map(({ item }) => priceLookupKey(item));
    const priceBatches = [];
    for (let index = 0; index < lookupKeys.length; index += 10) {
      priceBatches.push(stripe.prices.list({ active: true, lookup_keys: lookupKeys.slice(index, index + 10), limit: 10, expand: ['data.product'] }));
    }
    const stripePrices = (await Promise.all(priceBatches)).flatMap((batch) => batch.data);
    const pricesByLookup = new Map(stripePrices.map((price) => [price.lookup_key, price]));

    const lineItems = lines.map(({ item, quantity }) => {
      const price = pricesByLookup.get(priceLookupKey(item));
      if (!price || price.unit_amount !== directPriceCents(item) || price.currency !== 'usd') {
        throw new Error(`Direct checkout pricing is not ready for ${item.name}.`);
      }
      const availableQuantity = availableStripeQuantity(maxQuantity(item), price.product);
      if (availableQuantity === null) throw new Error(`Direct checkout inventory is not ready for ${item.name}.`);
      if (availableQuantity < 1) throw new Error(`${item.name} is sold out.`);
      if (quantity > availableQuantity) throw new Error(`Only ${availableQuantity} of ${item.name} is currently available.`);
      return checkoutLineItem(price.id, quantity);
    });

    const itemSubtotalCents = lines.reduce((sum, { item, quantity }) => sum + directPriceCents(item) * quantity, 0);
    const shipping = shippingQuote(itemSubtotalCents, lines);
    const shippingThresholdLabel = formatMoney(shipping.thresholdCents);
    const shippingTier = shipping.free ? `free_${shipping.thresholdCents / 100}_plus` : 'standard_weight_based';

    const listingIds = lines.map(({ item }) => item.id).join(',');
    const origin = checkoutOrigin(request);
    const member = payload.member === true
      ? await (await import('../../lib/club-runtime.mjs')).prepareMemberCheckout(request, context, stripe, lines, pricesByLookup, payload.useReward !== false, payload.expectedReward)
      : null;
    const sessionParams = {
      mode: 'payment',
      line_items: lineItems,
      success_url: `${origin}/checkout-success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/out-now.html?checkout=cancelled`,
      customer_creation: 'always',
      billing_address_collection: 'auto',
      shipping_address_collection: { allowed_countries: ['US'] },
      shipping_options: [{
        shipping_rate_data: {
          type: 'fixed_amount',
          fixed_amount: { amount: shipping.amountCents, currency: 'usd' },
          display_name: shipping.free ? 'Free standard shipping' : `USPS Ground Advantage (${Math.max(1, Math.ceil(shipping.weightOz / 16))} lb estimated)`,
          delivery_estimate: {
            minimum: { unit: 'business_day', value: 2 },
            maximum: { unit: 'business_day', value: 5 }
          }
        }
      }],
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
      phone_number_collection: { enabled: true },
      allow_promotion_codes: false,
      expires_at: Math.floor(Date.now() / 1000) + (31 * 60),
      metadata: { source: 'discontinuedclub.com', listing_ids: listingIds, shipping_tier: shippingTier, dc_orders_version: '1', ...attribution },
      payment_intent_data: { metadata: { source: 'discontinuedclub.com', listing_ids: listingIds, shipping_tier: shippingTier } },
      custom_text: { shipping_address: { message: `Shipping is weight-based below a ${shippingThresholdLabel} item subtotal. ${shippingThresholdLabel}+ ships free, before tax. Change quantities in the website cart to recalculate shipping. Orders before 12 PM Central are prepared for same-day drop-off whenever possible.` } }
    };
    if (member) {
      delete sessionParams.customer_creation;
      sessionParams.customer = member.customer;
      sessionParams.customer_update = { shipping: 'auto', address: 'auto' };
      sessionParams.cancel_url = `${origin}/account.html?checkout=1`;
    }
    const session = preorder
      ? await openPreorderCheckout(stripe, preorderInventory(context), preorder, sessionParams, member?.open)
      : member ? await member.open(sessionParams) : await stripe.checkout.sessions.create(sessionParams);

    if (attribution.dc_journey && session.livemode === true) {
      try {
        await funnelService(context).record({ journey: attribution.dc_journey, article: attribution.dc_article, event: 'checkout_opened' });
      } catch { console.error('Checkout analytics unavailable'); }
    }
    return json({ url: session.url });
  } catch (error) {
    console.error('Checkout error', error?.name || 'Error');
    if (error.name === 'OrderError' || (Number.isInteger(error.status) && error.status >= 400 && error.status < 600)) return json({ error: error.message }, error.status);
    const message = error instanceof SyntaxError ? 'Your cart could not be read.' : error.message;
    const knownCartError = /cart|product|quantity|available|pricing|inventory|sold out/i.test(message);
    return json({ error: knownCartError ? message : 'Stripe could not open checkout. Please try again.' }, knownCartError ? 400 : 500);
  }
};
