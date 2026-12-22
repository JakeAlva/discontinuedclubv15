import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import { createClubService, rewardQuote, rewardDrink } from './club.mjs';
import { accountConfig, createCustomerAuthenticator } from './customer-auth.mjs';
import { accountOrigins, orderService } from './order-runtime.mjs';
import { loadStripeOrder, normalizeEmail, OrderError } from './orders.mjs';
import { createClubHandlers } from './club-http.mjs';
import { findCatalogItem, maxQuantity, storeConfig } from './store-catalog.mjs';

export function clubStoreName(context) {
  if (!context?.deploy?.context || !/^[A-Za-z0-9_-]+$/.test(context.deploy.id || '')) throw new OrderError('Club storage is not configured.', 503);
  return `dc-club-v1-${context.deploy.context === 'production' ? 'production' : `preview-${context.deploy.id}`}`;
}
export function clubCart(input) {
  if (!Array.isArray(input) || input.length > storeConfig.maxCartLines) throw new OrderError('Your cart could not be read.');
  const seen = new Set();
  return input.map((line) => {
    const item = findCatalogItem(line?.id), quantity = line?.quantity;
    if (!item || seen.has(item.id) || item.directCheckoutEnabled === false || !Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity(item)) throw new OrderError('Your cart availability changed. Review it before checkout.');
    seen.add(item.id); return { item, quantity };
  });
}

export function clubRuntime(request, context, client) {
  if (context?.deploy?.context !== 'production' || !process.env.STRIPE_SECRET_KEY) throw new OrderError('Club benefits are only available on the live store.', 503);
  const stripe = client || new Stripe(process.env.STRIPE_SECRET_KEY);
  const origins = accountOrigins(request, context);
  const authenticate = createCustomerAuthenticator({ config: accountConfig(process.env, true), secretKey: process.env.CLERK_SECRET_KEY, origins });
  const orders = orderService(context);
  const service = createClubService({ store: getStore({ name: clubStoreName(context), consistency: 'strong' }), stripe,
    getOrders: async (email) => {
      // Reconcile matching guest Customers too; delayed webhooks must not grant a second welcome offer.
      let checked = 0;
      for await (const customer of stripe.customers.list({ email: normalizeEmail(email), limit: 100 })) {
        if (++checked > 500) throw new OrderError('Your order history needs a manual check. Please contact us.', 503);
        for await (const session of stripe.checkout.sessions.list({ customer: customer.id, limit: 100 })) {
          if (++checked > 1000) throw new OrderError('Your order history needs a manual check. Please contact us.', 503);
          if (session.livemode !== true || session.mode !== 'payment' || session.metadata?.source !== 'discontinuedclub.com' || session.payment_status !== 'paid' || !(session.amount_total > 0) || normalizeEmail(session.customer_details?.email) !== normalizeEmail(email)) continue;
          await orders.save(await loadStripeOrder(stripe, session.id));
        }
      }
      const result = [];
      let offset = 0;
      do { const page = await orders.list({ email, offset }); result.push(...page.orders); offset = page.nextOffset; } while (offset !== null);
      return result;
    }
  });
  return { service, authenticate, origins };
}

export async function prepareMemberCheckout(request, context, stripe, lines, prices, useReward, expectedReward) {
  const { authenticate, service } = clubRuntime(request, context, stripe);
  const identity = await authenticate(request);
  const membership = await service.summary(identity.email);
  const quote = rewardQuote(lines, membership.offers, useReward);
  if ((quote.offer?.id || null) !== (expectedReward || null)) throw new OrderError('Your Club reward changed. Refresh your account and review the updated total before checkout.', 409);
  if (membership.pending && useReward) throw new OrderError('A Club checkout is already open. Resume or cancel it from your account.', 409);
  const customer = await service.customer(identity.email);
  const productIds = lines.filter(({ item }) => rewardDrink(item)).map(({ item }) => {
    const product = prices.get(`dc_${item.id}_direct`)?.product;
    return typeof product === 'string' ? product : product?.id;
  });
  if (quote.offer?.scope === 'drinks' && productIds.some((id) => !id)) throw new OrderError('Club drink pricing is not ready. Please try again.', 503);
  return { customer, quote, open: (params, options) => service.open(identity.email, quote.offer, productIds, params, options) };
}

export async function handleClub(request, context) {
  try {
    const runtime = clubRuntime(request, context);
    return createClubHandlers({ ...runtime, cart: clubCart })(request);
  } catch (error) {
    const { orderJson } = await import('./order-http.mjs');
    return orderJson({ error: error instanceof OrderError ? error.message : 'Club benefits are temporarily unavailable.' }, error.status || 503);
  }
}
