import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createOrderService, loadStripeOrder, OrderError, paymentDetails, trackingLink } from '../lib/orders.mjs';
import { createOrderHandlers } from '../lib/order-http.mjs';
import { accountConfig, createCustomerAuthenticator } from '../lib/customer-auth.mjs';
import { orderStoreName } from '../lib/order-runtime.mjs';
import { memoryReviewStore } from './helpers/review-store.mjs';

const now = () => Date.parse('2026-12-21T20:00:00Z');
const origin = 'https://discontinuedclub.com';
const adminKey = 'local-test-only-not-a-real-key-123456789';
const sample = (n = 1, overrides = {}) => ({
  id: `cs_live_SAMPLE${n}`, reference: `SAMPLE${n}`, created: 1797600000 + n,
  email: 'buyer@example.test', name: 'Test Buyer', shipping: { line1: 'Test only', city: 'Example', country: 'US' },
  currency: 'usd', total: 2099, subtotal: 1598, shippingTotal: 501, taxTotal: 0,
  paymentStatus: 'paid', refunded: 0, paymentIntentId: `pi_SAMPLE${n}`,
  items: [{ name: 'Sample drink', quantity: 2, amount: 1598, productId: 'sample' }],
  initialFulfillment: 'awaiting_shipment', checkedAt: new Date(now()).toISOString(), ...overrides
});
const payment = { id: 'pi_SAMPLE', status: 'succeeded', latest_charge: { paid: true, amount_refunded: 0, refunded: false } };
function setup() {
  const store = memoryReviewStore();
  store.get = async (key) => (await store.getWithMetadata(key))?.data || null;
  const service = createOrderService({ store, now });
  return { store, service };
}
const verify = async () => ({ paymentStatus: 'paid', refunded: 0 });
const shipment = (order, overrides = {}) => ({ id: order.id, version: order.version || '', status: 'shipped', carrier: 'USPS', tracking: '9334611043900257779103', shippedDate: '2026-12-21', ...overrides });

test('order retries preserve shipment and deduplicate records', async () => {
  const { service } = setup(); const order = sample();
  await service.save(order);
  await service.fulfill(shipment(await service.get(order.id)), verify);
  await service.save(order); await service.save(order);
  assert.equal((await service.get(order.id)).fulfillment.status, 'shipped');
  assert.equal((await service.list({ admin: true })).orders.length, 1);
});
test('historical imports remain unconfirmed, not awaiting shipment', async () => {
  const { service } = setup(); await service.save(sample(1, { initialFulfillment: 'unconfirmed' }));
  assert.equal((await service.list({ admin: true, status: 'awaiting_shipment' })).total, 0);
  assert.equal((await service.list({ admin: true })).counts.unconfirmed, 1);
});
test('customer history is canonical-email scoped and omits address, name and payment reference', async () => {
  const { service, store } = setup(); await service.save(sample()); await service.save(sample(2, { email: 'other@example.test' }));
  const result = await service.list({ email: ' BUYER@example.test ' });
  assert.equal(result.total, 1);
  for (const property of ['email', 'name', 'shipping', 'paymentIntentId', 'version']) assert.equal(property in result.orders[0], false);
  const index = [...store.records.keys()].find((k) => k.startsWith('email/') && k.includes('SAMPLE1'));
  await store.setJSON(index, { id: sample(2).id });
  assert.equal((await service.list({ email: 'buyer@example.test' })).total, 0);
  await assert.rejects(service.list(), { status: 403 });
});
test('all index pages are read and order pages are newest first', async () => {
  const { service } = setup();
  for (let n = 1; n <= 23; n++) await service.save(sample(n));
  const first = await service.list({ email: 'buyer@example.test' });
  assert.equal(first.total, 23); assert.equal(first.orders.length, 20); assert.equal(first.orders[0].id, sample(23).id);
  const second = await service.list({ email: 'buyer@example.test', offset: first.nextOffset });
  assert.equal(second.orders.length, 3); assert.equal(second.nextOffset, null);
  await assert.rejects(service.list({ admin: true, offset: -1 }), { status: 400 });
});
test('changed checkout email is rejected instead of granting a new owner access', async () => {
  const { service } = setup(); await service.save(sample());
  await assert.rejects(service.save(sample(1, { email: 'other@example.test' })), { status: 409 });
});
test('payment refresh cannot overwrite a newer snapshot', async () => {
  const { service } = setup();
  await service.save(sample(1, { paymentStatus: 'refunded', checkedAt: '2026-12-22T00:00:00Z' }));
  await service.save(sample());
  assert.equal((await service.get(sample().id)).paymentStatus, 'refunded');
});
test('admin queue rechecks and persists refunds before offering an order for shipment', async () => {
  const { service } = setup(); await service.save(sample());
  const api = handlers(service, { verifyPayment: async () => ({ paymentStatus: 'refunded', refunded: 2099 }) });
  const response = await api.admin(request({ action: 'list', status: 'awaiting_shipment' }));
  const result = await response.json();
  assert.equal(result.total, 0); assert.equal(result.counts.payment_review, 1);
  assert.equal((await service.get(sample().id)).paymentStatus, 'refunded');
});
test('shipping calendar date is stable across subsequent tracking edits', async () => {
  const { service } = setup(); await service.save(sample());
  await service.fulfill(shipment(await service.get(sample().id), { shippedDate: '2026-12-19' }), verify);
  const updated = await service.get(sample().id);
  assert.equal(updated.fulfillment.shippedDate, '2026-12-19');
  await service.fulfill(shipment(updated, { shippedDate: updated.fulfillment.shippedDate, tracking: '9400000000000000000001' }), verify);
  assert.equal((await service.get(sample().id)).fulfillment.shippedDate, '2026-12-19');
});
test('concurrent shipment saves detect conflicts', async () => {
  const { service } = setup(); await service.save(sample()); const order = await service.get(sample().id);
  const results = await Promise.allSettled([service.fulfill(shipment(order), verify), service.fulfill(shipment(order), verify)]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.find((r) => r.status === 'rejected').reason.status, 409);
});
test('refunds and disputes cannot be shipped or put in awaiting shipment', async () => {
  const { service } = setup(); await service.save(sample()); const order = await service.get(sample().id);
  for (const paymentStatus of ['refunded', 'partially_refunded', 'disputed']) {
    for (const status of ['shipped', 'awaiting_shipment']) await assert.rejects(service.fulfill(shipment(order, { status }), async () => ({ paymentStatus })), { status: 409 });
  }
  await service.fulfill(shipment(order, { status: 'on_hold' }), async () => ({ paymentStatus: 'refunded' }));
});
test('shipment validation requires valid carrier, number and date or explicit no-tracking confirmation', async () => {
  const { service } = setup(); await service.save(sample()); const order = await service.get(sample().id);
  for (const overrides of [{ tracking: '' }, { carrier: 'javascript:' }, { tracking: '<script>alert(1)</script>' }, { shippedDate: 'garbage' }, { shippedDate: '2027-01-01' }, { shippedDate: '2026-02-30' }]) {
    await assert.rejects(service.fulfill(shipment(order, overrides), verify), { status: 400 });
  }
  await service.fulfill(shipment(order, { tracking: '', noTracking: true }), verify);
  assert.equal((await service.get(order.id)).fulfillment.trackingUrl, '');
  assert.match(trackingLink('UPS', '1Z 123456789'), /^https:\/\/www\.ups\.com\/track\?tracknum=1Z123456789$/);
});
test('fully refunded, partially refunded, disputed and paid amounts stay distinct', () => {
  assert.equal(paymentDetails(payment, 2099).paymentStatus, 'paid');
  for (const [charge, expected] of [[{ amount_refunded: 100 }, 'partially_refunded'], [{ amount_refunded: 2099 }, 'refunded'], [{ disputed: true }, 'disputed']]) {
    assert.equal(paymentDetails({ ...payment, latest_charge: { ...payment.latest_charge, ...charge } }, 2099).paymentStatus, expected);
  }
  assert.throws(() => paymentDetails({ status: 'processing' }, 2099), { status: 409 });
});
test('Stripe loader reads every line and accepts only live paid website sessions', async () => {
  const session = { id: sample().id, mode: 'payment', livemode: true, payment_status: 'paid', amount_total: 2099, amount_subtotal: 1598, currency: 'usd', created: sample().created, metadata: { source: 'discontinuedclub.com' }, payment_intent: payment, customer_details: { email: 'BUYER@example.test' }, collected_information: { shipping_details: { name: 'Test', address: { city: 'Example' } } } };
  const stripe = { checkout: { sessions: { retrieve: async () => session, listLineItems: () => (async function* () { for (let i = 0; i < 3; i++) yield { description: 'Test item', quantity: 1, amount_total: 100, price: { product: { metadata: { dc_listing_id: 'sample' } } } }; })() } } };
  const loaded = await loadStripeOrder(stripe, session.id, { now });
  assert.equal(loaded.items.length, 3); assert.equal(loaded.initialFulfillment, 'unconfirmed'); assert.equal(loaded.email, 'buyer@example.test'); assert.equal(loaded.shipping.city, 'Example');
  for (const [field, value] of [['livemode', false], ['payment_status', 'unpaid'], ['mode', 'subscription'], ['amount_total', 0]]) {
    const original = session[field]; session[field] = value;
    await assert.rejects(loadStripeOrder(stripe, session.id), { status: 404 }); session[field] = original;
  }
  session.metadata.dc_orders_version = '1'; assert.equal((await loadStripeOrder(stripe, session.id)).initialFulfillment, 'awaiting_shipment');
});

const request = (input, key = adminKey, extra = {}) => new Request(`${origin}/.netlify/functions/order-admin`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, ...extra }, body: JSON.stringify(input) });
function handlers(service, overrides = {}) {
  return createOrderHandlers({ service: () => service, adminKey: () => adminKey, origins: [origin], authenticate: async () => ({ email: 'buyer@example.test' }), sync: async () => ({ imported: 1, after: null }), verifyPayment: verify, ...overrides });
}
test('admin API denies missing keys, cross-origin requests, invalid bodies and wrong methods', async () => {
  const { service } = setup(); const api = handlers(service);
  assert.equal((await api.admin(request({ action: 'list' }, 'wrong'))).status, 401);
  assert.equal((await api.admin(request({ action: 'list' }, adminKey, { Origin: 'https://other.invalid' }))).status, 403);
  assert.equal((await api.admin(request({ action: 'list' }, adminKey, { 'Content-Type': 'text/plain' }))).status, 415);
  assert.equal((await api.admin(request({ action: 'list', extra: 'x'.repeat(8100) }))).status, 413);
  assert.equal((await api.admin(new Request(origin))).status, 405);
  assert.equal((await api.admin(request({ action: 'refund' }))).status, 400);
});
test('customer API ignores browser-provided email and requires authentication', async () => {
  const { service } = setup(); await service.save(sample()); await service.save(sample(2, { email: 'other@example.test' }));
  const req = new Request(`${origin}/.netlify/functions/customer-orders?email=other@example.test`);
  const result = await handlers(service).customer(req); const data = await result.json();
  assert.equal(data.orders.length, 1); assert.equal(data.orders[0].id, sample().id);
  assert.match(result.headers.get('Cache-Control'), /no-store/);
  assert.equal((await handlers(service, { authenticate: async () => { throw new OrderError('Sign in', 401); } }).customer(req)).status, 401);
});
test('Clerk trusts only server-verified primary email, not unverified secondary email or metadata', async () => {
  let options;
  const user = { id: 'user_test', primaryEmailAddressId: 'email_1', emailAddresses: [{ id: 'email_1', emailAddress: 'BUYER@example.test', verification: { status: 'verified' } }], publicMetadata: { email: 'someone@example.test' } };
  const client = { authenticateRequest: async (_, opts) => { options = opts; return { isAuthenticated: true, toAuth: () => ({ userId: user.id }) }; }, users: { getUser: async () => user } };
  const authenticate = createCustomerAuthenticator({ config: { enabled: true }, origins: [origin], client });
  assert.equal((await authenticate(new Request(origin))).email, 'buyer@example.test');
  assert.deepEqual(options.authorizedParties, [origin]); assert.equal(options.acceptsToken, 'session_token');
  user.emailAddresses[0].verification.status = 'unverified';
  await assert.rejects(authenticate(new Request(origin)), { status: 403 });
  user.emailAddresses[0].verification.status = 'verified'; user.banned = true;
  await assert.rejects(authenticate(new Request(origin)), { status: 403 });
  client.authenticateRequest = async () => ({ isAuthenticated: false });
  await assert.rejects(authenticate(new Request(origin)), { status: 401 });
});
test('account configuration stays disabled until production app keys match approved domain', () => {
  const encoded = Buffer.from('clerk.discontinuedclub.com$').toString('base64');
  const env = { CUSTOMER_ACCOUNTS_ENABLED: 'true', CLERK_PUBLISHABLE_KEY: `pk_live_${encoded}`, CLERK_SECRET_KEY: 'sk_live_testfixture' };
  assert.equal(accountConfig(env).enabled, true);
  assert.equal('secretKey' in accountConfig(env), false);
  assert.equal(accountConfig({ ...env, CLERK_SECRET_KEY: 'sk_test_testfixture' }).enabled, false);
  assert.equal(accountConfig({ ...env, CUSTOMER_ACCOUNTS_ENABLED: 'false' }).enabled, false);
  assert.equal(accountConfig({ ...env, CLERK_PUBLISHABLE_KEY: `pk_live_${Buffer.from('attacker.invalid$').toString('base64')}` }).enabled, false);
});
test('production and deploy preview stores cannot overlap', () => {
  assert.equal(orderStoreName({ deploy: { context: 'production', id: 'abc' } }), 'dc-customer-orders-v1-production');
  assert.equal(orderStoreName({ deploy: { context: 'deploy-preview', id: 'abc' } }), 'dc-customer-orders-v1-preview-abc');
  assert.throws(() => orderStoreName({}), { status: 503 });
});
test('guest checkout has no Clerk dependency and account/admin pages are noindex', async () => {
  const checkout = await readFile(new URL('../netlify/functions/create-checkout.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(checkout, /Clerk|customer-auth|authenticateRequest/);
  assert.match(checkout, /dc_orders_version: '1'/);
  for (const name of ['account.html', 'orders-admin.html']) {
    assert.match(await readFile(new URL(`../${name}`, import.meta.url), 'utf8'), /noindex, nofollow/);
  }
});
