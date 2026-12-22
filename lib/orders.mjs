import { createHash } from 'node:crypto';

export class OrderError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
export const validSessionId = (value) => /^cs_(live_|test_)?[A-Za-z0-9]{5,240}$/.test(value || '');
const emailKey = (email) => createHash('sha256').update(normalizeEmail(email)).digest('hex');
const recordKey = (id) => `orders/${id}`;
const fulfillmentKey = (id) => `fulfillment/${id}`;
const indexSuffix = (order) => `${String(9999999999 - order.created).padStart(10, '0')}_${order.id}`;
const read = (store, key) => store.getWithMetadata(key, { type: 'json', consistency: 'strong' });

export function trackingLink(carrier, number) {
  if (!number) return '';
  if (!/^[A-Za-z0-9 -]{8,40}$/.test(number)) throw new OrderError('Enter a valid tracking number.');
  const id = encodeURIComponent(number.replace(/[ -]/g, ''));
  const prefixes = {
    USPS: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=',
    UPS: 'https://www.ups.com/track?tracknum=',
    FedEx: 'https://www.fedex.com/fedextrack/?trknbr=',
    DHL: 'https://www.dhl.com/us-en/home/tracking.html?tracking-id='
  };
  if (!prefixes[carrier]) throw new OrderError('Choose a supported carrier.');
  return prefixes[carrier] + id;
}

export function paymentDetails(intent, total) {
  const charge = intent?.latest_charge;
  if (!intent || intent.status !== 'succeeded' || !charge || typeof charge !== 'object' || !charge.paid) {
    throw new OrderError('Payment could not be confirmed. Refresh from Stripe before continuing.', 409);
  }
  const refunded = charge.amount_refunded || 0;
  return {
    paymentStatus: charge.disputed ? 'disputed' : charge.refunded || refunded >= total ? 'refunded' : refunded ? 'partially_refunded' : 'paid',
    refunded,
    paymentIntentId: intent.id
  };
}

export async function loadStripeOrder(stripe, id, { live = true, now = Date.now } = {}) {
  if (!validSessionId(id)) throw new OrderError('Invalid order reference.');
  const checkedAt = new Date(now()).toISOString();
  const session = await stripe.checkout.sessions.retrieve(id, { expand: ['payment_intent.latest_charge'] });
  if (session.livemode !== live || session.mode !== 'payment' || session.metadata?.source !== 'discontinuedclub.com'
    || session.payment_status !== 'paid' || !(session.amount_total > 0)) throw new OrderError('A paid website order was not found.', 404);
  const items = [];
  for await (const line of stripe.checkout.sessions.listLineItems(id, { limit: 100, expand: ['data.price.product'] })) {
    const product = line.price?.product;
    items.push({
      name: line.description || product?.name || 'Purchased item',
      quantity: line.quantity,
      amount: line.amount_total,
      productId: typeof product === 'object' ? product?.metadata?.dc_listing_id || product?.metadata?.ebay_item_id || '' : ''
    });
    if (items.length > 100) throw new OrderError('Order needs manual review.', 409);
  }
  const shipping = session.collected_information?.shipping_details || session.shipping_details;
  return {
    id: session.id, reference: session.id.slice(-10).toUpperCase(), created: session.created,
    email: normalizeEmail(session.customer_details?.email),
    name: shipping?.name || session.customer_details?.name || '',
    shipping: shipping?.address || null,
    currency: session.currency, total: session.amount_total, subtotal: session.amount_subtotal,
    shippingTotal: session.total_details?.amount_shipping || 0,
    taxTotal: session.total_details?.amount_tax || 0,
    discountTotal: session.total_details?.amount_discount || 0,
    ...paymentDetails(session.payment_intent, session.amount_total), items,
    initialFulfillment: session.metadata.dc_orders_version === '1' ? 'awaiting_shipment' : 'unconfirmed',
    checkedAt
  };
}

function publicOrder(order, fulfillment) {
  return {
    id: order.id, reference: order.reference, created: order.created, currency: order.currency,
    total: order.total, subtotal: order.subtotal, shippingTotal: order.shippingTotal,
    taxTotal: order.taxTotal, discountTotal: order.discountTotal || 0, refunded: order.refunded, paymentStatus: order.paymentStatus,
    items: order.items, fulfillment
  };
}

export function createOrderService({ store, now = Date.now }) {
  async function save(order) {
    if (!validSessionId(order.id) || !Number.isInteger(order.created)) throw new OrderError('Invalid order.');
    // Payment snapshots and fulfillment are separate: retries must never undo shipping.
    for (let attempt = 0; attempt < 5; attempt++) {
      const previous = await read(store, recordKey(order.id));
      if (previous?.data.email && previous.data.email !== order.email) throw new OrderError('Checkout email changed; manual review required.', 409);
      if (previous && previous.data.checkedAt > order.checkedAt) { order = previous.data; break; }
      const result = await store.setJSON(recordKey(order.id), order, previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true });
      if (result?.modified) break;
      if (attempt === 4) throw new OrderError('Order storage is busy. Please retry.', 503);
    }
    const suffix = indexSuffix(order);
    await store.setJSON(`all/${suffix}`, { id: order.id });
    if (order.email) await store.setJSON(`email/${emailKey(order.email)}/${suffix}`, { id: order.id });
    return order;
  }

  async function get(id) {
    if (!validSessionId(id)) throw new OrderError('Invalid order reference.');
    const entry = await read(store, recordKey(id));
    if (!entry) throw new OrderError('Order not found.', 404);
    const fulfillment = await read(store, fulfillmentKey(id));
    return { ...entry.data, fulfillment: fulfillment?.data || { status: entry.data.initialFulfillment }, version: fulfillment?.etag || '' };
  }

  async function list({ email, admin = false, status = 'all', offset = 0, refreshPayment } = {}) {
    if (!admin && !email) throw new OrderError('Verify your checkout email first.', 403);
    if (!Number.isSafeInteger(offset) || offset < 0) throw new OrderError('Invalid page.');
    const prefix = admin ? 'all/' : `email/${emailKey(email)}/`;
    const keys = [];
    for await (const page of store.list({ prefix, paginate: true })) {
      keys.push(...page.blobs.map((blob) => blob.key));
    }
    const orders = [];
    const counts = { awaiting_shipment: 0, unconfirmed: 0, shipped: 0, on_hold: 0, payment_review: 0 };
    for (const key of keys.sort()) {
      const index = await store.get(key, { type: 'json' });
      if (!index) continue;
      let order = await get(index.id);
      // Index entries are only hints; authorize against the canonical record as well.
      if (!admin && normalizeEmail(order.email) !== normalizeEmail(email)) continue;
      if (refreshPayment) {
        const checkedAt = new Date(now()).toISOString();
        const payment = await refreshPayment(order);
        const { fulfillment, version, ...snapshot } = order;
        await save({ ...snapshot, ...payment, checkedAt });
        order = await get(order.id);
      }
      const bucket = order.paymentStatus === 'paid' ? order.fulfillment.status : 'payment_review';
      counts[bucket] = (counts[bucket] || 0) + 1;
      if (status === 'all' || bucket === status) orders.push(admin ? order : publicOrder(order, order.fulfillment));
    }
    const sliced = orders.slice(offset, offset + 20);
    return { orders: sliced, total: orders.length, counts: admin ? counts : undefined, summary: { shipped: counts.shipped }, nextOffset: offset + sliced.length < orders.length ? offset + sliced.length : null };
  }

  async function fulfill(input, verifyPayment) {
    const order = await get(input.id);
    if (!['awaiting_shipment', 'on_hold', 'shipped'].includes(input.status)) throw new OrderError('Choose a shipping status.');
    if (input.version !== order.version) throw new OrderError('This order changed in another window. Refresh before saving.', 409);
    const currentPayment = await verifyPayment(order);
    if (input.status !== 'on_hold' && currentPayment.paymentStatus !== 'paid') throw new OrderError('Refunded or disputed payments require manual review. Do not ship this order.', 409);
    const tracking = String(input.tracking || '').trim();
    const carrier = String(input.carrier || '');
    const noTracking = input.noTracking === true;
    if (input.status === 'shipped' && !tracking && !noTracking) throw new OrderError('Add tracking or confirm shipment without tracking.');
    const url = tracking ? trackingLink(carrier, tracking) : '';
    const centralDate = (value) => new Date(value).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
    const shippedDate = input.status === 'shipped' ? input.shippedDate : '';
    if (input.status === 'shipped' && (!/^\d{4}-\d{2}-\d{2}$/.test(shippedDate || '')
      || !Number.isFinite(Date.parse(`${shippedDate}T12:00:00Z`)) || new Date(`${shippedDate}T12:00:00Z`).toISOString().slice(0, 10) !== shippedDate
      || shippedDate > centralDate(now()) || shippedDate < centralDate(order.created * 1000))) throw new OrderError('Choose a shipment date between the order date and today.');
    const updated = {
      status: input.status, carrier: tracking ? carrier : '', tracking, trackingUrl: url,
      shippedDate: shippedDate || null,
      updatedAt: new Date(now()).toISOString()
    };
    const result = await store.setJSON(fulfillmentKey(order.id), updated, order.version ? { onlyIfMatch: order.version } : { onlyIfNew: true });
    if (!result?.modified) throw new OrderError('This order changed in another window. Refresh before saving.', 409);
    return { saved: true };
  }

  return { save, get, list, fulfill };
}
