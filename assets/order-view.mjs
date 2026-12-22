export const money = (amount, currency = 'usd') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format((amount || 0) / 100);
export const labels = { awaiting_shipment: 'Awaiting shipment', unconfirmed: 'Shipping status unconfirmed', shipped: 'Shipped', on_hold: 'On hold', paid: 'Paid', refunded: 'Refunded', partially_refunded: 'Partially refunded', disputed: 'Payment under review' };
export const node = (tag, text, className) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (className) el.className = className; return el; };
export const date = (value) => new Date(value).toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', year: 'numeric' });
const link = (text, href) => { const el = node('a', text); el.href = href; return el; };

export function renderOrder(order, { admin = false } = {}) {
  const row = node('article', undefined, 'order-row');
  const header = node('div', undefined, 'order-heading');
  const heading = node('div');
  heading.append(node('h2', `Order ${order.reference}`), node('small', date(order.created * 1000)));
  const status = order.paymentStatus === 'paid' ? order.fulfillment.status : order.paymentStatus;
  const badge = node('span', labels[status] || 'Contact us for an update', 'order-badge');
  badge.dataset.status = status;
  header.append(heading, badge); row.append(header);
  const items = node('ul', undefined, 'order-items');
  for (const item of order.items) {
    const li = node('li');
    const product = [...(window.DC_CATALOG || []), ...(window.DC_SOLD_CATALOG || [])].find((p) => p.id === item.productId);
    const img = node('img'); img.src = product && /^[A-Za-z0-9_-]+$/.test(product.id) ? `/assets/images/listings/branded/${product.id}.webp` : '/assets/images/logo-mark-clean.png'; img.alt = ''; img.loading = 'lazy';
    img.addEventListener('error', () => { img.src = '/assets/images/logo-mark-clean.png'; }, { once: true });
    const copy = node('div'); copy.append(node('strong', item.name), node('small', `Quantity ${item.quantity}`));
    li.append(img, copy, node('span', money(item.amount, order.currency))); items.append(li);
  }
  row.append(items);
  const totals = node('div', undefined, 'order-totals');
  for (const [title, amount] of [['Items', order.subtotal], ...(order.discountTotal ? [['Club discount', -order.discountTotal]] : []), ['Shipping', order.shippingTotal], ['Tax', order.taxTotal], ['Total paid', order.total], ...(order.refunded ? [['Refunded', order.refunded]] : [])]) {
    const entry = node('div', title); entry.append(node('strong', money(amount, order.currency))); totals.append(entry);
  }
  row.append(totals);
  if (order.fulfillment.shippedDate) row.append(node('p', `Shipped ${date(`${order.fulfillment.shippedDate}T12:00:00Z`)}`, 'order-detail'));
  const links = node('div', undefined, 'order-links');
  const tracking = order.fulfillment.trackingUrl;
  if (tracking) {
    try {
      const url = new URL(tracking);
      if (url.protocol === 'https:' && ['tools.usps.com', 'www.ups.com', 'www.fedex.com', 'www.dhl.com'].includes(url.hostname)) {
        const track = link(`Track with ${order.fulfillment.carrier}`, url.href); track.target = '_blank'; track.rel = 'noopener noreferrer'; links.append(track);
      }
    } catch { /* Malformed stored links must not become clickable. */ }
  }
  if (admin) {
    const payment = link('View Stripe payment', `https://dashboard.stripe.com/acct_1TEr2f3yNPlfvXfN/payments/${encodeURIComponent(order.paymentIntentId)}`);
    payment.target = '_blank'; payment.rel = 'noopener noreferrer'; links.append(payment);
  } else links.append(link('Get help with this order', `mailto:jacob@discontinuedclub.com?subject=${encodeURIComponent('Order ' + order.reference)}`));
  row.append(links);
  return row;
}
