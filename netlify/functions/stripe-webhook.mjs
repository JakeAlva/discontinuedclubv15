import Stripe from 'stripe';
import { appendProcessedSession, inventoryAdjustment, processedSessionIds } from '../../lib/stripe-inventory.mjs';
import { ebayAccessToken, endEbayListing, reviseEbayQuantity } from '../../lib/ebay-api.mjs';
import { funnelService } from '../../lib/funnel-runtime.mjs';
import { findCatalogItem } from '../../lib/store-catalog.mjs';
import { preorderInventory } from '../../lib/preorder-runtime.mjs';
import { findPreorderSettlementItem } from '../../lib/preorder-history.mjs';
import { capturePaidOrder } from '../../lib/order-runtime.mjs';

const ebayConfigured = () => ['EBAY_CLIENT_ID', 'EBAY_CLIENT_SECRET', 'EBAY_REFRESH_TOKEN']
  .every((name) => Boolean(process.env[name]));

async function mirrorWebsiteSaleToEbay(stripe, accessToken, product, targetStock, sessionId) {
  if (!accessToken || processedSessionIds(product, 'dc_ebay_sale_sessions', 'dc_last_ebay_sale_session').includes(sessionId)) return 'not_needed';
  const itemId = product.metadata?.ebay_item_id || product.metadata?.dc_listing_id;
  if (product.metadata?.dc_website_only === 'true' || findCatalogItem(itemId)?.websiteOnly) return 'website_only';
  if (!itemId) return 'missing_item_id';
  try {
    const listing = {
      id: itemId,
      sku: product.metadata?.ebay_sku || '',
      inventoryTrackingMethod: product.metadata?.ebay_inventory_tracking || 'ItemID'
    };
    if (targetStock === 0) await endEbayListing(accessToken, listing);
    else await reviseEbayQuantity(accessToken, listing, targetStock);
    await stripe.products.update(product.id, {
      metadata: {
        dc_ebay_stock: String(targetStock),
        dc_ebay_sale_sessions: appendProcessedSession(product, sessionId, 'dc_ebay_sale_sessions', 'dc_last_ebay_sale_session'),
        dc_last_ebay_sale_session: sessionId
      }
    });
    return targetStock === 0 ? 'ended' : 'updated';
  } catch (error) {
    console.error('Immediate eBay inventory update failed; scheduled sync will retry', itemId, error.message);
    return 'pending_scheduled_sync';
  }
}

async function updatePurchasedInventory(stripe, sessionId) {
  const lineItems = await stripe.checkout.sessions.listLineItems(sessionId, {
    limit: 100,
    expand: ['data.price.product']
  });
  const results = [];
  let ebayToken = null;
  if (ebayConfigured()) {
    try {
      ebayToken = await ebayAccessToken();
    } catch (error) {
      console.error('Could not authorize immediate eBay inventory update; scheduled sync will retry', error.message);
    }
  }

  for (const line of lineItems.data) {
    const expandedProduct = line.price?.product;
    const productId = typeof expandedProduct === 'string' ? expandedProduct : expandedProduct?.id;
    if (!productId) throw new Error(`Could not identify the Stripe product for checkout line ${line.id}`);
    const product = await stripe.products.retrieve(productId);
    const adjustment = inventoryAdjustment(product, line.quantity, sessionId);
    if (adjustment.status === 'already_applied') {
      const ebay = await mirrorWebsiteSaleToEbay(stripe, ebayToken, product, adjustment.stock, sessionId);
      results.push({ productId: product.id, status: adjustment.status, stock: adjustment.stock, ebay });
      continue;
    }
    if (adjustment.status !== 'update') {
      throw new Error(`Could not update Stripe inventory for checkout line ${line.id}: ${adjustment.status}`);
    }

    await stripe.products.update(product.id, {
      metadata: {
        dc_stock: String(adjustment.nextStock),
        dc_sale_sessions: appendProcessedSession(product, sessionId),
        dc_last_sale_session: sessionId
      }
    });
    const ebay = await mirrorWebsiteSaleToEbay(stripe, ebayToken, product, adjustment.nextStock, sessionId);
    results.push({
      productId: product.id,
      status: 'updated',
      previousStock: adjustment.previousStock,
      stock: adjustment.nextStock,
      quantity: line.quantity,
      ebay
    });
  }

  return { lineItems, results };
}

export default async (request, context) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new Response('Webhook is not configured', { status: 503 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event;
  try {
    const body = await request.text();
    if (body.length > 1_000_000) return new Response('Webhook request is too large', { status: 413 });
    event = stripe.webhooks.constructEvent(body, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error('Invalid Stripe webhook signature', error.message);
    return new Response('Invalid signature', { status: 400 });
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object;
    if (session.metadata?.source === 'discontinuedclub.com' && session.payment_status !== 'unpaid') {
      try {
        const preorderItem = findPreorderSettlementItem(session.metadata.dc_preorder_item);
        if (session.metadata.dc_preorder_item && !preorderItem?.preorder) throw new Error('Unknown preorder item');
        if (preorderItem) await preorderInventory(context).settle(preorderItem, session);
        const { lineItems, results } = preorderItem
          ? { lineItems: { data: [] }, results: [{ status: 'preorder_claims_paid', item: preorderItem.id }] }
          : await updatePurchasedInventory(stripe, session.id);
        console.log(JSON.stringify({
          event: 'direct_order_paid',
          sessionId: session.id,
          amountTotal: session.amount_total,
          listingIds: session.metadata.listing_ids,
          items: lineItems.data.map((line) => ({ description: line.description, quantity: line.quantity })),
          inventory: results
        }));
      } catch (error) {
        console.error('Paid order inventory update failed', session.id, error.message);
        return new Response('Inventory update failed', { status: 500 });
      }
      if (session.livemode === true && session.payment_status === 'paid') {
        try { await capturePaidOrder(stripe, context, session.id); }
        catch {
          console.error('Paid order storage unavailable; retry required');
          return new Response('Order storage retry required', { status: 500 });
        }
      }
      if (session.livemode === true && session.payment_status === 'paid' && session.metadata.dc_journey) {
        try { await funnelService(context).purchase(session); }
        catch {
          // Stripe retries; inventory already uses a per-session idempotency guard.
          console.error('Paid order analytics unavailable');
          return new Response('Analytics retry required', { status: 500 });
        }
      }
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const item = findPreorderSettlementItem(session.metadata?.dc_preorder_item);
    if (session.metadata?.source === 'discontinuedclub.com' && item?.preorder) {
      try { await preorderInventory(context).settle(item, session); }
      catch { return new Response('Preorder inventory retry required', { status: 500 }); }
    }
  }

  return new Response('ok', { status: 200 });
};
