import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createClubService, memberKey, rewardDrink, rewardEligibility, rewardQuote } from '../lib/club.mjs';
import { createClubHandlers } from '../lib/club-http.mjs';
import { clubCart, clubStoreName } from '../lib/club-runtime.mjs';
import { OrderError } from '../lib/orders.mjs';
import { memoryReviewStore } from './helpers/review-store.mjs';

const email = 'buyer@example.test';
const origin = 'https://discontinuedclub.com';
const paid = { id: 'cs_live_PREVIOUS', total: 2000, refunded: 0, paymentStatus: 'paid' };
const lines = [
  { item: { id: 'soda', name: 'Mountain Dew Sample', category: 'drinks', directPriceCents: 799, shippingWeightOz: 16 }, quantity: 2 },
  { item: { id: 'shirt', name: 'Sample shirt', category: 'apparel', directPriceCents: 4999, shippingWeightOz: 16 }, quantity: 1 },
  { item: { id: 'tea', name: 'Liquid Death x Pop-Tarts Carnage', category: 'drinks', directPriceCents: 1000, shippingWeightOz: 16 }, quantity: 1 }
];
function setup(previousOrders = [paid]) {
  let time = Date.parse('2026-12-22T18:00:00Z'), serial = 0;
  const store = memoryReviewStore(), sessions = new Map(), coupons = [], creates = [];
  const stripe = {
    customers: { create: async (params) => ({ id: 'cus_MEMBER', ...params }), retrieve: async () => ({ id: 'cus_MEMBER', email }) },
    coupons: { create: async (params) => { coupons.push(params); return params; } },
    checkout: { sessions: {
      create: async (params, options) => {
        const previous = creates.find((entry) => entry.options.idempotencyKey === options.idempotencyKey);
        if (previous) return sessions.get(previous.sessionId);
        const id = `cs_live_SAMPLE${sessions.size + 1}`;
        const session = { id, livemode: true, metadata: params.metadata, payment_status: 'unpaid', status: 'open', url: `https://checkout.stripe.com/c/pay/${id}` };
        sessions.set(id, session); creates.push({ params, options, sessionId: id }); return session;
      },
      retrieve: async (id) => sessions.get(id),
      list: () => (async function* () { yield* sessions.values(); })(),
      expire: async (id) => { const session = sessions.get(id); if (session.payment_status === 'paid') throw new Error('Already paid'); session.status = 'expired'; return session; }
    } }
  };
  const service = createClubService({ store, stripe, now: () => time, token: () => `claim-${++serial}`, getOrders: async () => previousOrders });
  const params = { customer: 'cus_MEMBER', expires_at: Math.floor(time / 1000) + 1860, metadata: { source: 'discontinuedclub.com' }, allow_promotion_codes: false, payment_intent_data: { metadata: { source: 'discontinuedclub.com' } }, line_items: [{ price: 'price_SODA', quantity: 2 }] };
  return { store, stripe, service, sessions, coupons, creates, params, advance: (ms) => { time += ms; } };
}
test('welcome is only for a verified identity with no previous paid website orders', () => {
  assert.equal(rewardEligibility([])[0].available, true);
  for (const paymentStatus of ['paid', 'refunded', 'partially_refunded', 'disputed']) assert.equal(rewardEligibility([{ ...paid, paymentStatus }])[0].available, false);
  assert.equal(rewardEligibility([], ['welcome'])[0].available, false);
});
test('returning reward is once only, with refunded/disputed qualification excluded', () => {
  assert.equal(rewardEligibility([paid])[1].available, true);
  assert.equal(rewardEligibility([])[1].available, false);
  assert.equal(rewardEligibility([{ ...paid, paymentStatus: 'refunded', refunded: 2000 }])[1].available, false);
  assert.equal(rewardEligibility([{ ...paid, paymentStatus: 'disputed' }])[1].available, false);
  assert.equal(rewardEligibility([paid, paid], ['return'])[1].available, false);
});
test('10% is restricted to soda and energy products, not tea, water, accessories or jerseys', () => {
  for (const name of ['Mountain Dew Citrus Cherry', 'Alani Nu Ruby Apple', 'Bloom Pear Scare', 'Bloom Pop Crisp Apple', 'Gorgie Shirley Splash', 'Red Bull Winter Edition', 'Liquid Death Blood Zero']) assert.equal(rewardDrink({ name, category: 'drinks' }), true);
  for (const item of [{ name: 'Liquid Death Sparkling Water', category: 'drinks' }, lines[2].item, { name: 'Mountain Dew cup', category: 'collectibles' }, lines[1].item, { name: 'Unknown drink', category: 'drinks' }]) assert.equal(rewardDrink(item), false);
  const quote = rewardQuote(lines, rewardEligibility([paid]));
  assert.equal(quote.discount, 160); assert.equal(quote.eligibleSubtotal, 1598); assert.equal(quote.subtotal, 7597);
  assert.equal(quote.items[1].eligible, false); assert.equal(quote.items[2].eligible, false);
  assert.equal(quote.estimate, quote.subtotal - quote.discount + quote.shipping);
});
test('5% covers all direct items; shipping is unchanged and offers do not stack', () => {
  const first = rewardQuote(lines, rewardEligibility([]));
  assert.equal(first.discount, 80 + 250 + 50); assert.equal(first.offer.id, 'welcome');
  const none = rewardQuote(lines, rewardEligibility([]), false);
  assert.equal(none.discount, 0); assert.equal(none.shipping, first.shipping);
  assert.equal(rewardQuote([lines[1]], rewardEligibility([paid])).offer, null);
});
test('members are keyed by normalized verified email and marketing is opt-in', async () => {
  const { service, store } = setup();
  assert.equal((await service.summary(email)).marketing, false);
  assert.equal((await service.members()).length, 1);
  await service.preference(email, true);
  assert.equal((await service.summary(' BUYER@example.test ')).marketing, true);
  await service.preference(email, false);
  assert.equal((await service.summary(email)).marketing, false);
  assert.equal([...store.records.keys()].filter((key) => key.startsWith('members/')).length, 1);
  assert.equal((await service.members())[0].email, email);
  await assert.rejects(service.preference(email, 'yes'), { status: 400 });
});
test('Stripe receives one coupon restricted to eligible products and locks checkout to the verified customer', async () => {
  const { service, params, coupons, creates } = setup();
  const offer = (await service.summary(email)).offers[1];
  const customer = await service.customer(email); assert.equal(customer, 'cus_MEMBER');
  await service.open(email, offer, ['prod_SODA', 'prod_SODA'], params);
  assert.deepEqual(coupons[0].applies_to, { products: ['prod_SODA'] }); assert.equal(coupons[0].max_redemptions, 1); assert.equal(coupons[0].percent_off, 10);
  assert.equal(creates[0].params.customer, 'cus_MEMBER'); assert.equal(creates[0].params.allow_promotion_codes, undefined);
  assert.equal(creates[0].params.discounts.length, 1); assert.equal(creates[0].params.metadata.dc_club_member, memberKey(email));
});
test('concurrent checkout requests cannot create two redeemable sessions', async () => {
  const { service, params, creates } = setup(); const offer = (await service.summary(email)).offers[1];
  const result = await Promise.allSettled([service.open(email, offer, ['prod_SODA'], params), service.open(email, offer, ['prod_SODA'], params)]);
  assert.equal(result.filter((value) => value.status === 'fulfilled').length, 1); assert.equal(creates.length, 1);
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params), { status: 409 });
});
test('cancelled or expired checkouts release rewards; paying consumes them permanently', async () => {
  const { service, params, sessions } = setup(); const offer = (await service.summary(email)).offers[1];
  await service.open(email, offer, ['prod_SODA'], params);
  assert.equal((await service.summary(email)).pending.reward, 'return');
  await service.cancel(email, 'return'); assert.equal((await service.summary(email)).pending, null);
  const second = await service.open(email, offer, ['prod_SODA'], params); sessions.get(second.id).payment_status = 'paid'; sessions.get(second.id).status = 'complete';
  const summary = await service.summary(email); assert.equal(summary.pending, null); assert.equal(summary.offers[1].reason, 'used');
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params), { status: 409 });
  await assert.rejects(service.cancel(email, 'return'), { status: 409 });
});
test('pre-session reward rejections are identified without releasing uncertain Stripe checkouts', async () => {
  const { service, params, stripe, coupons } = setup(); const offer = (await service.summary(email)).offers[1];
  await assert.rejects(service.open(email, { ...offer, percent: 100 }, ['prod_SODA'], params), { checkoutNotCreated: true });
  await assert.rejects(service.open(email, offer, [], params), { checkoutNotCreated: true });
  assert.equal(coupons.length, 0);
  stripe.checkout.sessions.create = async () => { throw new Error('Connection interrupted'); };
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params), error => error.checkoutNotCreated !== true);
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params), { checkoutNotCreated: true, status: 409 });
});
test('unknown API outcomes are retained and recovered before another checkout is allowed', async () => {
  const { service, stripe, params, creates } = setup(); const offer = (await service.summary(email)).offers[1];
  const create = stripe.checkout.sessions.create;
  stripe.checkout.sessions.create = async (...args) => { await create(...args); throw new Error('Response interrupted'); };
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params));
  stripe.checkout.sessions.create = create;
  assert.equal((await service.summary(email)).pending.url.includes('checkout.stripe.com'), true);
  await assert.rejects(service.open(email, offer, ['prod_SODA'], params), { status: 409 }); assert.equal(creates.length, 1);
});
test('pending asynchronous payments do not release a reward', async () => {
  const { service, params, sessions } = setup(); const offer = (await service.summary(email)).offers[1];
  const session = await service.open(email, offer, ['prod_SODA'], params); sessions.get(session.id).status = 'complete';
  const summary = await service.summary(email); assert.equal(summary.pending.processing, true);
  await assert.rejects(service.cancel(email, 'return'), { status: 409 });
});
test('foreign Stripe sessions cannot settle a member claim', async () => {
  const { service, params, sessions } = setup(); const offer = (await service.summary(email)).offers[1];
  const session = await service.open(email, offer, ['prod_SODA'], params); sessions.get(session.id).metadata.dc_club_member = memberKey('other@example.test');
  await assert.rejects(service.summary(email), { status: 409 });
});
test('Club API enforces authentication, origin, body limits, and never trusts a supplied email or percentage', async () => {
  const { service } = setup(); let authenticated = email;
  const handler = createClubHandlers({ service, origins: [origin], cart: () => lines, authenticate: async () => { if (!authenticated) throw new OrderError('Please sign in', 401); return { email: authenticated }; } });
  const req = (body, headers = {}) => new Request(origin + '/.netlify/functions/club', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const response = await handler(req({ action: 'quote', items: [], email: 'other@example.test', percent: 100 })); const data = await response.json();
  assert.equal(data.email, email); assert.equal(data.quote.discount, 160); assert.match(response.headers.get('Cache-Control'), /private, no-store/);
  assert.equal((await handler(req({ action: 'preferences', marketing: true }, { Origin: 'https://other.test' }))).status, 403);
  assert.equal((await handler(req({ action: 'preferences', marketing: true, extra: 'x'.repeat(9000) }))).status, 413);
  authenticated = null; assert.equal((await handler(req({ action: 'quote', items: [] }))).status, 401);
});
test('cart validation rejects altered quantities and preview data is isolated', () => {
  assert.throws(() => clubCart([{ id: 'bloom-pear-scare', quantity: -1 }]), { status: 400 });
  assert.throws(() => clubCart([{ id: 'bloom-pear-scare', quantity: 1 }, { id: 'bloom-pear-scare', quantity: 1 }]), { status: 400 });
  assert.equal(clubStoreName({ deploy: { context: 'production', id: 'live' } }), 'dc-club-v1-production');
  assert.notEqual(clubStoreName({ deploy: { context: 'deploy-preview', id: 'preview1' } }), 'dc-club-v1-production');
});
test('guest checkout remains optional and marketing consent is not bundled into signup', async () => {
  const checkout = await readFile(new URL('../netlify/functions/create-checkout.mjs', import.meta.url), 'utf8');
  assert.match(checkout, /payload\.member === true/); assert.match(checkout, /member \? await member\.open\(sessionParams\) : await stripe\.checkout\.sessions\.create\(sessionParams\)/);
  assert.match(checkout, /sessionParams\.customer_update = \{ shipping: 'auto', address: 'auto' \}/);
  const html = await readFile(new URL('../account.html', import.meta.url), 'utf8'); assert.match(html, /Guest checkout is always available/); assert.doesNotMatch(html, /id="club-marketing" checked/);
});
