import { renderOrder, node } from './order-view.mjs';

const status = document.querySelector('#account-status');
const history = document.querySelector('#account-history');
const login = document.querySelector('#account-login');
const list = document.querySelector('#customer-orders');
const more = document.querySelector('#account-more');
let clerk, offset = 0, sessionId = null, generation = 0, busy = false;

async function loadScript(src, key) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src; script.crossOrigin = 'anonymous';
    if (key) script.dataset.clerkPublishableKey = key;
    script.onload = resolve; script.onerror = () => reject(new Error('Sign-in could not load. Please try again. Guest checkout is still available.'));
    document.head.append(script);
  });
}

async function loadOrders(append = false) {
  if (busy || !clerk?.session) return;
  const current = generation;
  busy = true;
  more.disabled = true; document.querySelector('#account-refresh').disabled = true;
  status.className = ''; status.textContent = 'Loading orders...';
  if (!append) { offset = 0; list.replaceChildren(); more.hidden = true; }
  try {
    const token = await clerk.session.getToken();
    const response = await fetch(`/.netlify/functions/customer-orders?offset=${offset}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Orders could not load.');
    if (current !== generation) return;
    document.querySelector('#account-email').textContent = data.email;
    for (const order of data.orders) list.append(renderOrder(order));
    if (!data.total) list.append(node('p', 'No website orders are linked to this verified email yet. Recent payments can take a moment to appear; contact us if an older order is missing.', 'orders-muted'));
    offset = data.nextOffset;
    more.hidden = offset === null;
    status.textContent = '';
  } catch (error) {
    if (current === generation) { status.textContent = error.message; status.className = 'orders-error'; }
  } finally {
    if (current === generation) { busy = false; more.disabled = false; document.querySelector('#account-refresh').disabled = false; }
  }
}

function sessionChanged() {
  const id = clerk.session?.id || null;
  if (id === sessionId && history.hidden === !id) return;
  sessionId = id; generation++; busy = false;
  list.replaceChildren(); document.querySelector('#account-email').textContent = '';
  history.hidden = !id; login.hidden = Boolean(id); more.hidden = true;
  status.textContent = '';
  clerk.unmountSignIn(document.querySelector('#account-auth'));
  clerk.unmountSignUp(document.querySelector('#account-auth'));
  clerk.unmountUserButton(document.querySelector('#account-user'));
  if (id) {
    clerk.mountUserButton(document.querySelector('#account-user'));
    loadOrders();
  } else {
    const options = { routing: 'hash', forceRedirectUrl: '/account.html', signInUrl: '/account.html', signUpUrl: '/account.html?signup=1', signInForceRedirectUrl: '/account.html', signUpForceRedirectUrl: '/account.html' };
    if (new URLSearchParams(location.search).has('signup')) clerk.mountSignUp(document.querySelector('#account-auth'), options);
    else clerk.mountSignIn(document.querySelector('#account-auth'), options);
  }
}

document.querySelector('#account-refresh').addEventListener('click', () => loadOrders());
more.addEventListener('click', () => loadOrders(true));
document.querySelector('#account-signout').addEventListener('click', async () => {
  generation++; list.replaceChildren(); history.hidden = true;
  await clerk.signOut({ redirectUrl: '/account.html' });
});
window.addEventListener('pagehide', () => { generation++; list.replaceChildren(); });
window.addEventListener('pageshow', (event) => { if (event.persisted) location.reload(); });

try {
  const response = await fetch('/.netlify/functions/account-config', { cache: 'no-store' });
  const config = await response.json();
  if (!response.ok || !config.enabled) throw new Error('Customer accounts are not open yet. You can still check out as a guest and contact us for order updates.');
  await loadScript(`${config.frontendOrigin}/npm/@clerk/ui@1/dist/ui.browser.js`);
  await loadScript(`${config.frontendOrigin}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`, config.publishableKey);
  clerk = window.Clerk;
  await clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor }, signInUrl: '/account.html', signUpUrl: '/account.html?signup=1', signInForceRedirectUrl: '/account.html', signUpForceRedirectUrl: '/account.html' });
  sessionId = undefined;
  sessionChanged();
  clerk.addListener(sessionChanged);
} catch (error) { status.textContent = error.message; status.className = 'orders-error'; }
