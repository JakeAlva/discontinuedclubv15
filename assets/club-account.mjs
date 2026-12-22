import { node, money } from './order-view.mjs';

const $ = (id) => document.getElementById(id);
let clerk, epoch = 0, refreshId = 0, membership, lastCart = '', checkoutBusy = false, quoteReady = false;
export function readMemberCart() {
  try { const cart = JSON.parse(localStorage.getItem('dc_direct_cart_v1') || '[]'); return Array.isArray(cart) ? cart.map(({ id, quantity }) => ({ id, quantity })) : []; }
  catch { return []; }
}
function selectTab(name, focus = false) {
  document.querySelectorAll('[data-club-tab]').forEach((tab) => {
    const selected = tab.dataset.clubTab === name;
    tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
    $('club-panel-' + tab.dataset.clubTab).hidden = !selected;
    if (selected && focus) tab.focus();
  });
  if (name === 'checkout' && clerk?.session) refreshClub();
}
document.querySelectorAll('[data-club-tab]').forEach((tab, index, tabs) => {
  tab.addEventListener('click', () => selectTab(tab.dataset.clubTab));
  tab.addEventListener('keydown', (event) => {
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    if (next >= 0) { event.preventDefault(); selectTab(tabs[next].dataset.clubTab, true); }
  });
});
document.querySelectorAll('[data-club-switch]').forEach((button) => button.addEventListener('click', () => selectTab(button.dataset.clubSwitch, true)));

async function api(body) {
  if (!clerk?.session) throw new Error('Please sign in again.');
  const token = await clerk.session.getToken();
  const response = await fetch('/.netlify/functions/club', { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Your Club benefits could not load.');
  return data;
}
export function resetClub() {
  epoch++; refreshId++; clerk = null; membership = null; checkoutBusy = false; quoteReady = false; lastCart = '';
  for (const id of ['club-rewards', 'club-cart', 'club-checkout-totals', 'club-pending']) $(id).replaceChildren();
  for (const id of ['club-status', 'club-member-since', 'club-preference-status', 'club-checkout-status', 'club-checkout-note']) $(id).textContent = '';
  for (const id of ['club-order-count', 'club-shipped-count', 'club-next-reward']) $(id).textContent = '\u2014';
  $('club-marketing').checked = false; $('club-marketing').disabled = true; $('club-save-preferences').disabled = true;
  $('club-checkout').disabled = true; $('club-use-reward-label').hidden = true; $('club-pending').hidden = true;
}
export function connectClub(client) {
  clerk = client;
  try { localStorage.setItem('dc_club_member', '1'); sessionStorage.removeItem('dc_club_signup_email'); } catch { /* Optional browser storage. */ }
  if (new URLSearchParams(location.search).has('checkout')) { selectTab('checkout'); return; }
  else if (new URLSearchParams(location.search).has('signup')) selectTab('rewards');
  refreshClub();
}
function renderBenefits(data) {
  const offers = data.offers;
  $('club-member-since').textContent = 'Member since ' + new Date(data.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'America/Chicago' });
  const available = offers.find((offer) => offer.available);
  $('club-next-reward').textContent = available ? available.percent + '%' : 'Member';
  $('club-marketing').checked = data.marketing;
  $('club-marketing').disabled = false; $('club-save-preferences').disabled = false;
  $('club-rewards').replaceChildren(...offers.map((offer) => {
    const card = node('article', undefined, 'club-reward');
    card.append(node('span', offer.id === 'welcome' ? 'Your welcome gift' : 'A thank-you for coming back', 'club-reward-tag'), node('div', offer.percent + '% off', 'club-reward-percent'), node('h3', offer.id === 'welcome' ? 'Your first website order' : 'Your next soda & energy order'));
    card.append(node('p', offer.id === 'welcome' ? 'Any category. One use after email verification, before your first paid website order.' : 'One use after a paid website purchase. Applies only to soda and energy drinks, including those in a mixed cart.'));
    const status = data.pending?.reward === offer.id ? 'Checkout in progress' : offer.available ? 'Ready to use' : offer.reason === 'used' ? 'Reward redeemed' : offer.reason === 'purchase_required' ? 'Unlocks after your first purchase' : 'For first-time website customers';
    card.append(node('span', status, 'club-reward-state'));
    if (offer.available || data.pending?.reward === offer.id) {
      const link = node('a', readMemberCart().length ? 'Use at member checkout' : 'Shop the store');
      link.href = readMemberCart().length ? '#club-panel-checkout' : offer.id === 'return' ? '/out-now.html?category=drinks' : '/out-now.html'; link.className = 'btn btn-dark';
      if (readMemberCart().length) link.addEventListener('click', (event) => { event.preventDefault(); selectTab('checkout', true); });
      card.append(link);
    }
    return card;
  }));
}
function renderPending(pending) {
  const host = $('club-pending'); host.replaceChildren(); host.hidden = !pending;
  if (!pending) return;
  host.append(node('strong', 'You have a Club checkout in progress'), node('p', pending.processing ? 'Your payment or checkout is still being confirmed. Try Refresh shortly, or contact us if this continues.' : 'Resume it, or cancel this unpaid checkout before using your reward with an updated cart.'));
  if (pending.url) {
    const actions = node('div', undefined, 'orders-actions');
    const link = node('a', 'Resume secure checkout', 'btn btn-dark');
    const url = new URL(pending.url);
    if (url.protocol === 'https:' && url.hostname === 'checkout.stripe.com') { link.href = url.href; actions.append(link); }
    const cancel = node('button', 'Cancel unpaid checkout', 'btn btn-light'); cancel.type = 'button';
    cancel.addEventListener('click', async () => {
      const current = epoch; cancel.disabled = true;
      try { await api({ action: 'cancel', reward: pending.reward }); if (current === epoch) await refreshClub(); }
      catch (error) { if (current === epoch) $('club-status').textContent = error.message; }
      finally { if (current === epoch) cancel.disabled = false; }
    });
    actions.append(cancel); host.append(actions);
  }
}
function renderQuote(quote, pending) {
  const host = $('club-cart'); host.replaceChildren(); $('club-checkout-totals').replaceChildren();
  $('club-use-reward-label').hidden = !membership.offers.some((offer) => offer.available);
  $('club-checkout').disabled = !quote?.items.length || checkoutBusy || Boolean(pending && $('club-use-reward').checked);
  if (!quote?.items.length) {
    const empty = node('div', undefined, 'club-empty'); empty.append(node('h3', 'Find something worth coming back for.'), node('p', 'Your cart is empty. Your eligible Club reward will be waiting when you return.'));
    const link = node('a', 'Shop current finds', 'btn btn-dark'); link.href = '/out-now.html'; empty.append(link); host.append(empty); $('club-checkout-note').textContent = ''; return;
  }
  for (const item of quote.items) {
    const row = node('div', undefined, 'club-cart-line'), img = node('img'); img.src = `/assets/images/listings/branded/${encodeURIComponent(item.id)}.webp`; img.alt = ''; img.width = 60; img.height = 74;
    const copy = node('div'); copy.append(node('strong', item.name), node('small', `Quantity ${item.quantity}${item.eligible && quote.offer ? ' | ' + quote.offer.percent + '% reward eligible' : ''}`));
    row.append(img, copy, node('span', money(item.amount))); host.append(row);
  }
  for (const [title, amount, extra] of [['Items', quote.subtotal], ...(quote.discount ? [[quote.offer.name, -quote.discount, ' club-total-discount']] : []), ['Shipping', quote.shipping], ['Estimated total', quote.estimate]]) {
    const row = node('div', undefined, 'club-total' + (extra || '')); row.append(node('span', title), node('strong', money(amount))); $('club-checkout-totals').append(row);
  }
  $('club-checkout-note').textContent = 'Before any required tax. Stripe confirms the final total. Shipping eligibility uses the item subtotal before Club discounts.' + (!quote.offer && $('club-use-reward').checked && membership.offers.some((offer) => offer.id === 'return' && offer.available) ? ' Add soda or energy drinks to use your 10% reward.' : '');
}
export async function refreshClub() {
  if (!clerk?.session) return;
  const current = epoch, requestId = ++refreshId;
  const items = readMemberCart(); lastCart = JSON.stringify(items);
  quoteReady = false;
  $('club-status').textContent = 'Checking your Club benefits...'; $('club-checkout').disabled = true;
  try {
    const data = await api({ action: 'quote', items, useReward: $('club-use-reward').checked });
    if (current !== epoch || requestId !== refreshId) return;
    membership = data; quoteReady = true; renderBenefits(data); renderPending(data.pending); renderQuote(data.quote, data.pending); $('club-status').textContent = '';
  } catch (error) {
    if (current === epoch && requestId === refreshId) { $('club-status').textContent = error.message; $('club-checkout').disabled = true; }
  }
}
$('club-use-reward').addEventListener('change', refreshClub);
$('club-preferences').addEventListener('submit', async (event) => {
  event.preventDefault(); const current = epoch; $('club-save-preferences').disabled = true; $('club-preference-status').textContent = 'Saving...';
  try { const saved = await api({ action: 'preferences', marketing: $('club-marketing').checked }); if (current === epoch) { membership.marketing = saved.marketing; $('club-preference-status').textContent = saved.marketing ? "You're on the list for Club offers and new finds." : 'Club marketing emails are turned off.'; } }
  catch (error) { if (current === epoch) $('club-preference-status').textContent = error.message; }
  finally { if (current === epoch) $('club-save-preferences').disabled = false; }
});
$('club-checkout').addEventListener('click', async () => {
  if (checkoutBusy || !clerk?.session) return;
  const current = epoch; checkoutBusy = true; $('club-checkout').disabled = true; $('club-checkout-status').textContent = 'Confirming availability and opening Stripe...';
  try {
    const token = await clerk.session.getToken();
    const analytics = await import('./funnel.mjs').catch(() => null); analytics?.track('checkout_attempt');
    const response = await fetch('/.netlify/functions/create-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ member: true, useReward: $('club-use-reward').checked, expectedReward: membership?.quote?.offer?.id || null, items: readMemberCart(), analytics: analytics?.attribution() }) });
    const data = await response.json();
    if (current !== epoch) return;
    if (!response.ok || !data.url) throw new Error(data.error || 'Checkout could not open.');
    const url = new URL(data.url);
    if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com') throw new Error('Checkout could not be verified.');
    location.assign(url.href);
  } catch (error) { if (current === epoch) { $('club-checkout-status').textContent = error.message; await refreshClub(); } }
  finally { if (current === epoch) { checkoutBusy = false; $('club-checkout').disabled = !quoteReady || !readMemberCart().length || Boolean(membership?.pending && $('club-use-reward').checked); } }
});
window.addEventListener('storage', (event) => { if ((!event.storageArea || event.storageArea === localStorage) && (event.key === 'dc_direct_cart_v1' || event.key === null)) refreshClub(); });
window.addEventListener('dc:cart-updated', () => { if (JSON.stringify(readMemberCart()) !== lastCart) refreshClub(); });
window.addEventListener('pagehide', resetClub);
