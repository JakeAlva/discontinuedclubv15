import { renderOrder, node } from './order-view.mjs';
import { connectClub, resetClub, refreshClub } from './club-account.mjs';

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
    document.querySelector('#club-order-count').textContent = data.total;
    document.querySelector('#club-shipped-count').textContent = data.summary?.shipped ?? '\u2014';
    for (const order of data.orders) list.append(renderOrder(order));
    if (!data.total) {
      const empty = node('div', undefined, 'club-empty'); empty.append(node('h3', 'Your next find starts here.'), node('p', 'No website orders are linked to this verified email yet. Recent payments can take a moment to appear. Used another email at checkout? Sign in with that verified email to see those orders.'));
      const shop = node('a', 'Explore the shop', 'btn btn-dark'); shop.href = '/out-now.html'; empty.append(shop); list.append(empty);
    }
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
  resetClub();
  list.replaceChildren(); document.querySelector('#account-email').textContent = '';
  history.hidden = !id; login.hidden = Boolean(id); more.hidden = true;
  status.textContent = '';
  clerk.unmountSignIn(document.querySelector('#account-auth'));
  clerk.unmountSignUp(document.querySelector('#account-auth'));
  clerk.unmountUserButton(document.querySelector('#account-user'));
  if (id) {
    clerk.mountUserButton(document.querySelector('#account-user'));
    connectClub(clerk);
    loadOrders();
  } else {
    const destination = new URLSearchParams(location.search).has('checkout') ? '/account.html?checkout=1' : '/account.html';
    let emailAddress = '';
    try { emailAddress = sessionStorage.getItem('dc_club_signup_email') || ''; } catch { /* Optional signup prefill. */ }
    const options = { routing: 'hash', forceRedirectUrl: destination, signInUrl: destination, signUpUrl: '/account.html?signup=1' + (destination.includes('checkout') ? '&checkout=1' : ''), signInForceRedirectUrl: destination, signUpForceRedirectUrl: destination, initialValues: { emailAddress }, appearance: { variables: { colorPrimary: '#253b27', borderRadius: '6px', fontFamily: 'Inter, Arial, sans-serif' } } };
    if (new URLSearchParams(location.search).has('signup')) clerk.mountSignUp(document.querySelector('#account-auth'), options);
    else clerk.mountSignIn(document.querySelector('#account-auth'), options);
  }
}

document.querySelector('#account-refresh').addEventListener('click', () => { loadOrders(); refreshClub(); });
more.addEventListener('click', () => loadOrders(true));
document.querySelector('#account-signout').addEventListener('click', async () => {
  generation++; resetClub(); list.replaceChildren(); history.hidden = true;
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
