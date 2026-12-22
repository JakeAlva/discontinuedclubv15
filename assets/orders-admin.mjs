import { renderOrder, node, labels } from './order-view.mjs';

const status = document.querySelector('#orders-status');
const login = document.querySelector('#orders-login');
const dashboard = document.querySelector('#orders-dashboard');
const list = document.querySelector('#admin-orders');
const filter = document.querySelector('#orders-filter');
const more = document.querySelector('#orders-more');
const syncButton = document.querySelector('#orders-sync');
let key = '', offset = 0, epoch = 0, busy = false;

function lock() {
  key = ''; epoch++; list.replaceChildren();
  dashboard.hidden = true; login.hidden = false;
  document.querySelector('#orders-key').value = '';
  status.textContent = ''; document.querySelector('#order-counts').replaceChildren();
  document.querySelector('#club-members-list').replaceChildren(); document.querySelector('#club-members-status').textContent = '';
  document.querySelector('#club-members-panel').hidden = true; document.querySelector('#club-members-toggle').setAttribute('aria-expanded', 'false');
}

async function api(input) {
  const response = await fetch('/.netlify/functions/order-admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(input), cache: 'no-store' });
  const data = await response.json();
  if (response.status === 401) lock();
  if (!response.ok) throw new Error(data.error || 'Order request failed.');
  return data;
}

function field(form, title, name, type = 'text') {
  const label = node('label', title); const input = node('input'); input.name = name; input.type = type; label.append(input); form.append(label); return input;
}
function selection(form, title, name, options, selected) {
  const label = node('label', title); const input = node('select'); input.name = name;
  for (const [value, text] of options) { const option = node('option', text); option.value = value; option.selected = value === selected; input.append(option); }
  label.append(input); form.append(label); return input;
}
function adminOrder(order) {
  const row = renderOrder(order, { admin: true });
  const management = node('div', undefined, 'order-management');
  const details = node('div'); details.append(node('h3', 'Ship to'));
  const address = order.shipping;
  details.append(node('address', address ? [order.name, address.line1, address.line2, [address.city, address.state, address.postal_code].filter(Boolean).join(' '), address.country].filter(Boolean).join('\n') : 'Shipping address unavailable. Check Stripe before shipping.', 'order-address'));
  details.append(node('p', order.email, 'order-detail'));
  details.append(node('p', `Payment checked: ${new Date(order.checkedAt).toLocaleString('en-US', { timeZone: 'America/Chicago' })} Central`, 'orders-muted'));
  const form = node('form', undefined, 'order-form');
  form.append(node('h3', 'Shipment'));
  const current = order.fulfillment;
  const shipStatus = selection(form, 'Status', 'status', [['', 'Choose status'], ['awaiting_shipment', 'Awaiting shipment'], ['shipped', 'Shipped'], ['on_hold', 'On hold']], current.status);
  selection(form, 'Carrier', 'carrier', [['', 'Choose carrier'], ['USPS', 'USPS'], ['UPS', 'UPS'], ['FedEx', 'FedEx'], ['DHL', 'DHL']], current.carrier || '');
  const tracking = field(form, 'Tracking number', 'tracking'); tracking.value = current.tracking || ''; tracking.maxLength = 40;
  const shipped = field(form, 'Shipment date', 'shippedDate', 'date');
  shipped.value = current.shippedDate || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  shipped.max = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  shipped.min = new Date(order.created * 1000).toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const checkboxLabel = node('label', undefined, 'order-checkbox');
  const checkbox = node('input'); checkbox.type = 'checkbox'; checkbox.name = 'noTracking'; checkbox.checked = current.status === 'shipped' && !current.tracking;
  checkboxLabel.append(checkbox, node('span', 'Confirm shipped without a tracking number')); form.append(checkboxLabel);
  const save = node('button', 'Save shipment', 'btn btn-dark'); save.type = 'submit'; form.append(save);
  const message = node('p'); message.setAttribute('role', 'status'); form.append(message);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!shipStatus.value) { message.textContent = 'Choose a shipping status.'; return; }
    const input = Object.fromEntries(new FormData(form));
    input.noTracking = checkbox.checked;
    save.disabled = true; message.textContent = 'Saving...';
    const currentEpoch = epoch;
    try {
      await api({ ...input, action: 'fulfill', id: order.id, version: order.version });
      if (currentEpoch !== epoch) return;
      await load(); status.textContent = `Shipment saved for ${order.reference}. No email sent.`;
    } catch (error) { message.textContent = error.message; message.className = 'orders-error'; }
    finally { save.disabled = false; }
  });
  management.append(details, form); row.append(management); return row;
}

async function load(append = false) {
  const current = epoch;
  more.disabled = true;
  if (!append) { offset = 0; list.replaceChildren(); more.hidden = true; }
  const result = await api({ action: 'list', status: filter.value, offset });
  if (current !== epoch) return;
  login.hidden = true; dashboard.hidden = false;
  const counts = document.querySelector('#order-counts'); counts.replaceChildren();
  for (const name of ['awaiting_shipment', 'unconfirmed', 'shipped']) {
    const entry = node('div'); entry.append(node('strong', String(result.counts[name] || 0)), node('span', labels[name])); counts.append(entry);
  }
  result.orders.forEach((order) => list.append(adminOrder(order)));
  if (!result.total) list.append(node('p', 'No orders in this view. Refresh from Stripe to reconcile paid website orders.', 'orders-muted'));
  offset = result.nextOffset; more.hidden = offset === null; more.disabled = false;
}

async function action(fn) {
  if (busy) return;
  busy = true; status.className = ''; syncButton.disabled = true; filter.disabled = true;
  try { await fn(); }
  catch (error) { status.textContent = error.message; status.className = 'orders-error'; }
  finally { busy = false; syncButton.disabled = false; filter.disabled = false; more.disabled = false; }
}
login.addEventListener('submit', (event) => {
  event.preventDefault();
  key = document.querySelector('#orders-key').value; document.querySelector('#orders-key').value = '';
  action(async () => { status.textContent = 'Loading orders...'; await load(); status.textContent = ''; });
});
document.querySelector('#orders-lock').addEventListener('click', lock);
filter.addEventListener('change', () => action(async () => { status.textContent = ''; await load(); }));
more.addEventListener('click', () => action(() => load(true)));
syncButton.addEventListener('click', () => action(async () => {
  const current = epoch;
  let after = '', total = 0;
  do {
    if (current !== epoch) return;
    status.textContent = `Checking Stripe... ${total} paid orders reconciled.`;
    const result = await api({ action: 'sync', after });
    after = result.after; total += result.imported;
  } while (after);
  if (current !== epoch) return;
  await load(); status.textContent = `Stripe check complete. ${total} paid website orders reconciled. No payments or customer emails changed.`;
}));
window.addEventListener('pagehide', lock);
window.addEventListener('pageshow', (event) => { if (event.persisted) lock(); });

document.querySelector('#club-members-toggle').addEventListener('click', () => action(async () => {
  const panel = document.querySelector('#club-members-panel'); panel.hidden = !panel.hidden;
  document.querySelector('#club-members-toggle').setAttribute('aria-expanded', String(!panel.hidden));
  if (panel.hidden) return;
  const current = epoch; document.querySelector('#club-members-status').textContent = 'Loading members...';
  const { members } = await api({ action: 'club-members' }); if (current !== epoch) return;
  document.querySelector('#club-members-status').textContent = `${members.length} members; ${members.filter((member) => member.marketing).length} opted in to Club emails.`;
  const table = node('table'), head = node('thead'), header = node('tr');
  for (const label of ['Email', 'Club emails', 'Preference updated']) header.append(node('th', label));
  head.append(header); table.append(head); const body = node('tbody');
  for (const member of members) { const row = node('tr'); row.append(node('td', member.email), node('td', member.marketing ? 'Opted in' : 'Not subscribed'), node('td', member.consentAt ? new Date(member.consentAt).toLocaleDateString('en-US', { timeZone: 'America/Chicago' }) : '-')); body.append(row); }
  table.append(body); document.querySelector('#club-members-list').replaceChildren(table);
}));
document.querySelector('#club-members-export').addEventListener('click', () => action(async () => {
  const current = epoch; const { members } = await api({ action: 'club-members' }); if (current !== epoch) return;
  const cell = (value) => '"' + String(value || '').replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [['Email', 'Opted in at'], ...members.filter((member) => member.marketing).map((member) => [member.email, member.consentAt])];
  const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = node('a'); link.href = url; link.download = 'discontinued-club-opted-in-members.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#club-members-status').textContent = `Exported ${rows.length - 1} opted-in members. No emails sent.`;
}));
