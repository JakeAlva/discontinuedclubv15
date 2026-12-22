import { getStore } from '@netlify/blobs';
import Stripe from 'stripe';
import { createOrderService, OrderError, loadStripeOrder, paymentDetails, validSessionId } from './orders.mjs';
import { createOrderHandlers, orderJson } from './order-http.mjs';
import { accountConfig, createCustomerAuthenticator } from './customer-auth.mjs';

export function orderStoreName(context) {
  if (!context?.deploy?.context || !/^[A-Za-z0-9_-]+$/.test(context.deploy.id || '')) throw new OrderError('Order storage is not configured.', 503);
  return `dc-customer-orders-v1-${context.deploy.context === 'production' ? 'production' : `preview-${context.deploy.id}`}`;
}

export function orderService(context) {
  return createOrderService({ store: getStore({ name: orderStoreName(context), consistency: 'strong' }) });
}

export async function capturePaidOrder(stripe, context, sessionId) {
  if (context?.deploy?.context !== 'production') return;
  await orderService(context).save(await loadStripeOrder(stripe, sessionId));
}

export function accountOrigins(request, context) {
  return context?.deploy?.context === 'production'
    ? ['https://discontinuedclub.com', 'https://www.discontinuedclub.com']
    : [new URL(request.url).origin];
}

export function handleOrders(kind, request, context) {
  const production = context?.deploy?.context === 'production';
  const configuration = accountConfig(process.env, production);
  const stripe = () => {
    if (!production || !process.env.STRIPE_SECRET_KEY) throw new OrderError('Live orders are available only on the production site.', 503);
    return new Stripe(process.env.STRIPE_SECRET_KEY);
  };
  const origins = accountOrigins(request, context);
  const handlers = createOrderHandlers({
    origins,
    service: () => orderService(context),
    adminKey: () => process.env.REVIEWS_ADMIN_KEY,
    authenticate: createCustomerAuthenticator({ config: configuration, secretKey: process.env.CLERK_SECRET_KEY, origins }),
    verifyPayment: async (order) => paymentDetails(await stripe().paymentIntents.retrieve(order.paymentIntentId, { expand: ['latest_charge'] }), order.total),
    members: async () => (await import('./club-runtime.mjs')).clubRuntime(request, context).service.members(),
    sync: async (after) => {
      if (after && !validSessionId(after)) throw new OrderError('Invalid Stripe page.');
      const client = stripe();
      const page = await client.checkout.sessions.list({ limit: 20, ...(after ? { starting_after: after } : {}) });
      let imported = 0;
      for (const session of page.data) {
        if (session.livemode !== true || session.mode !== 'payment' || session.payment_status !== 'paid' || session.metadata?.source !== 'discontinuedclub.com' || !(session.amount_total > 0)) continue;
        await orderService(context).save(await loadStripeOrder(client, session.id));
        imported++;
      }
      return { imported, after: page.has_more ? page.data.at(-1).id : null, checkedAt: new Date().toISOString() };
    }
  });
  return handlers[kind](request);
}

export function publicAccountConfig(request, context) {
  if (request.method !== 'GET') return orderJson({ error: 'Method not allowed.' }, 405);
  return orderJson(accountConfig(process.env, context?.deploy?.context === 'production'));
}
