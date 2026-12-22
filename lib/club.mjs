import { createHash, randomUUID } from 'node:crypto';
import { normalizeEmail, OrderError } from './orders.mjs';
import { directPriceCents, shippingQuote } from './store-catalog.mjs';

export const CLUB_VERSION = '2026-12-22';
export const memberKey = (email) => createHash('sha256').update(normalizeEmail(email)).digest('hex');
const rewards = {
  welcome: { id: 'welcome', percent: 5, name: 'Club welcome: 5% off', scope: 'all' },
  return: { id: 'return', percent: 10, name: 'Club thank-you: 10% off drinks', scope: 'drinks' }
};

// Tea and water are not part of the soda/energy offer. Unknown new brands fail closed.
export function rewardDrink(item) {
  return item.category === 'drinks' && /^(?:Alani Nu|Bloom (?:Pear|Energy|Pop)|Coca-Cola|Dr Pepper|Gorgie|Liquid Death Blood Zero|Monster|Mountain Dew|Pepsi|Red Bull|Sprite|Starry)\b/i.test(item.name || '');
}

export function rewardEligibility(orders, redeemed = []) {
  const previous = orders.length > 0;
  const qualifying = orders.some((order) => ['paid', 'partially_refunded'].includes(order.paymentStatus) && order.total > (order.refunded || 0));
  return [
    { ...rewards.welcome, available: !previous && !redeemed.includes('welcome'), reason: redeemed.includes('welcome') ? 'used' : previous ? 'past_order' : '' },
    { ...rewards.return, available: qualifying && !redeemed.includes('return'), reason: redeemed.includes('return') ? 'used' : !qualifying ? 'purchase_required' : '' }
  ];
}

export function rewardQuote(lines, offers, useReward = true) {
  const subtotal = lines.reduce((sum, { item, quantity }) => sum + directPriceCents(item) * quantity, 0);
  const offer = useReward ? offers.find((entry) => entry.available) : null;
  const eligible = offer ? lines.filter(({ item }) => offer.scope === 'all' || rewardDrink(item)) : [];
  const eligibleSubtotal = eligible.reduce((sum, { item, quantity }) => sum + directPriceCents(item) * quantity, 0);
  // Stripe rounds each discounted line; the final tax-inclusive amount is shown there.
  const discount = eligible.reduce((sum, { item, quantity }) => sum + Math.round(directPriceCents(item) * quantity * offer.percent / 100), 0);
  const shipping = shippingQuote(subtotal, lines);
  return { subtotal, discount, shipping: shipping.amountCents, estimate: subtotal - discount + shipping.amountCents,
    offer: eligibleSubtotal > 0 ? offer : null, eligibleSubtotal,
    items: lines.map(({ item, quantity }) => ({ id: item.id, name: item.name, quantity, amount: directPriceCents(item) * quantity, eligible: eligible.some((line) => line.item.id === item.id) })) };
}

export function createClubService({ store, stripe, getOrders, now = Date.now, token = randomUUID }) {
  const read = (key) => store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
  const profileKey = (email) => `members/${memberKey(email)}`;
  const claimKey = (email, reward) => `claims/${memberKey(email)}/${reward}`;
  const timestamp = () => new Date(now()).toISOString();
  async function write(key, data, previous) {
    const result = await store.setJSON(key, data, previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true });
    if (!result?.modified) throw new OrderError('Your Club account changed. Please refresh and try again.', 409);
    return { data, etag: result.etag };
  }
  async function profile(email) {
    const key = profileKey(email);
    const existing = await read(key);
    if (existing) return existing.data;
    try { return (await write(key, { email: normalizeEmail(email), joinedAt: timestamp(), marketing: false }, null)).data; }
    catch (error) { const saved = await read(key); if (saved) return saved.data; throw error; }
  }
  async function preference(email, enabled) {
    if (typeof enabled !== 'boolean') throw new OrderError('Choose whether to receive Club emails.');
    await profile(email);
    const key = profileKey(email), previous = await read(key);
    return (await write(key, { ...previous.data, marketing: enabled, consentAt: timestamp(), consentVersion: CLUB_VERSION }, previous)).data;
  }
  async function resolve(email, reward) {
    const key = claimKey(email, reward);
    let record = await read(key);
    if (!record || ['redeemed', 'expired'].includes(record.data.state)) return record;
    let session;
    if (record.data.sessionId) session = await stripe.checkout.sessions.retrieve(record.data.sessionId);
    else {
      // Recover an accepted request whose response/storage write was interrupted.
      let count = 0;
      for await (const candidate of stripe.checkout.sessions.list({ created: { gte: Math.floor(record.data.started / 1000) - 5 }, limit: 100 })) {
        if (++count > 1000) throw new OrderError('Club checkout needs a manual check. Please contact us.', 503);
        if (candidate.metadata?.dc_club_claim === record.data.claim) { session = candidate; break; }
      }
      if (!session && now() > record.data.expires * 1000 + 60000) {
        return write(key, { ...record.data, state: 'expired' }, record);
      }
    }
    if (!session) return record;
    if (session.livemode !== true || session.metadata?.source !== 'discontinuedclub.com'
      || session.metadata.dc_club_member !== memberKey(email) || session.metadata.dc_club_reward !== reward
      || session.metadata.dc_club_claim !== record.data.claim) throw new OrderError('Club checkout could not be verified.', 409);
    const state = session.payment_status === 'paid' ? 'redeemed' : session.status === 'expired' ? 'expired' : 'open';
    const url = state === 'open' && session.status === 'open' ? session.url : null;
    if (record.data.state !== state || record.data.sessionId !== session.id || record.data.url !== url) {
      record = await write(key, { ...record.data, state, sessionId: session.id, url }, record);
    }
    return record;
  }
  async function summary(email) {
    const member = await profile(email);
    const claims = [];
    for (const reward of Object.keys(rewards)) claims.push(await resolve(email, reward));
    const orders = await getOrders(email);
    const offers = rewardEligibility(orders, claims.filter((claim) => claim?.data.state === 'redeemed').map((claim) => claim.data.reward));
    const pending = claims.find((claim) => ['opening', 'open'].includes(claim?.data.state));
    return { email: member.email, joinedAt: member.joinedAt, marketing: member.marketing, offers, orderCount: orders.length,
      pending: pending ? { reward: pending.data.reward, url: pending.data.url || null, processing: !pending.data.url } : null };
  }
  async function customer(email) {
    await profile(email);
    const key = profileKey(email), existing = await read(key);
    if (existing.data.customerId) {
      const customer = await stripe.customers.retrieve(existing.data.customerId);
      if (customer.deleted || normalizeEmail(customer.email) !== normalizeEmail(email)) throw new OrderError('Your checkout email needs a manual check. Please contact us.', 409);
      return customer.id;
    }
    const result = await stripe.customers.create({ email: normalizeEmail(email), metadata: { dc_club_member: memberKey(email) } }, { idempotencyKey: `dc-club-customer-${memberKey(email)}` });
    const latest = await read(key);
    if (latest.data.customerId) return latest.data.customerId;
    await write(key, { ...latest.data, customerId: result.id }, latest);
    return result.id;
  }
  async function open(email, offer, productIds, params, requestOptions = {}) {
    if (!offer) return stripe.checkout.sessions.create(params, requestOptions);
    let record, key, checkoutAttempted = false;
    try {
      const definition = rewards[offer.id];
      if (!definition || !offer.available || offer.percent !== definition.percent || offer.scope !== definition.scope
        || !params.customer || (offer.scope === 'drinks' && (!productIds.length || productIds.some((id) => !/^prod_[A-Za-z0-9]+$/.test(id || ''))))) {
        throw new OrderError('This Club reward could not be verified. Refresh your account.', 409);
      }
      key = claimKey(email, offer.id);
      const existing = await resolve(email, offer.id);
      if (existing?.data.state === 'redeemed') throw new OrderError('This Club reward has already been used. Refresh your account.', 409);
      if (existing && existing.data.state !== 'expired') throw new OrderError('A Club checkout is already open. Resume or cancel it from your account before starting another.', 409);
      // Conditional creation is the redemption lock, before any Stripe side effect.
      const claim = token(), couponId = `dc_club_${claim}`;
      record = await write(key, { reward: offer.id, claim, started: now(), expires: params.expires_at, state: 'opening', sessionId: null }, existing);
      await stripe.coupons.create({ id: couponId, name: offer.name, duration: 'once', percent_off: offer.percent, max_redemptions: 1,
        redeem_by: params.expires_at, ...(offer.scope === 'drinks' ? { applies_to: { products: [...new Set(productIds)] } } : {}) }, { idempotencyKey: `club-coupon-${claim}` });
      const metadata = { ...params.metadata, dc_club_member: memberKey(email), dc_club_claim: claim, dc_club_reward: offer.id };
      const { allow_promotion_codes, ...base } = params;
      checkoutAttempted = true;
      const session = await stripe.checkout.sessions.create({ ...base, discounts: [{ coupon: couponId }], metadata,
        payment_intent_data: { ...params.payment_intent_data, metadata: { ...params.payment_intent_data?.metadata, dc_club_reward: offer.id } } }, { idempotencyKey: `club-checkout-${claim}` });
      record = await write(key, { ...record.data, state: 'open', sessionId: session.id, url: session.url }, record);
      return session;
    } catch (error) {
      if (!checkoutAttempted) error.checkoutNotCreated = true;
      // An uncertain API outcome retains the claim until Stripe is reconciled.
      if (record && error.type === 'StripeInvalidRequestError') await write(key, { ...record.data, state: 'expired' }, record);
      throw error;
    }
  }
  async function cancel(email, reward) {
    if (!rewards[reward]) throw new OrderError('Unknown Club reward.');
    const record = await resolve(email, reward);
    if (!record || record.data.state === 'expired') return { cancelled: true };
    if (record.data.state === 'redeemed') throw new OrderError('This order is already paid. Contact us about your order.', 409);
    if (!record.data.sessionId || !record.data.url) throw new OrderError('Checkout is still being confirmed. Please try again shortly or contact us.', 409);
    await stripe.checkout.sessions.expire(record.data.sessionId);
    const latest = await resolve(email, reward);
    if (latest.data.state !== 'expired') throw new OrderError('Checkout is still processing. Please contact us.', 409);
    return { cancelled: true };
  }
  async function members() {
    const result = [];
    for await (const page of store.list({ prefix: 'members/', paginate: true })) {
      for (const entry of page.blobs) {
        const member = (await read(entry.key))?.data;
        if (member) result.push({ email: member.email, joinedAt: member.joinedAt, marketing: member.marketing, consentAt: member.consentAt || null });
      }
    }
    return result.sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
  }
  return { summary, preference, customer, open, cancel, members };
}
