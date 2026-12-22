const storageKey = 'dc_club_invite_after';
const supportedPage = /^\/(?:index\.html|out-now\.html|rare-drinks\.html)?$/.test(location.pathname) || location.pathname.startsWith('/products/');
function suppressed() {
  try { return localStorage.getItem('dc_club_member') === '1' || sessionStorage.getItem('dc_club_invite_seen') === '1' || Number(localStorage.getItem(storageKey) || 0) > Date.now(); }
  catch { return true; }
}
let attempts = 0, timer;
function invite() {
  if (!supportedPage || suppressed()) return;
  if (document.visibilityState !== 'visible' || document.querySelector('dialog[open], .analytics-choice') || document.body.classList.contains('cart-open') || document.body.classList.contains('menu-open')) {
    if (++attempts < 12) timer = setTimeout(invite, 5000);
    return;
  }
  const panel = document.createElement('aside'); panel.className = 'club-invite'; panel.setAttribute('aria-label', 'Join Discontinued Club');
  panel.innerHTML = '<button class="icon-button club-invite-close" type="button" aria-label="Dismiss Club invitation" title="Dismiss invitation"><img src="/assets/icons/x.svg" alt="" width="18" height="18"></button><img class="club-invite-mark" src="/assets/images/logo-mark-clean.png" alt="Discontinued Club" width="48" height="48"><p class="club-invite-kicker">A little something for joining</p><h2>5% off your first order.</h2><p>Join the Club for member rewards, order tracking, and the option to hear about special offers and new finds.</p><form><label for="club-invite-email">Email address</label><input type="email" id="club-invite-email" autocomplete="email" required maxlength="254" placeholder="you@example.com"><button type="submit" class="btn btn-dark">Join the Club &rarr;</button></form><small>Free account. Verify your email to claim. First website order only; shipping and tax excluded. <a href="/club-benefits.html">Offer details</a></small><a class="club-invite-signin" href="/account.html">Already a member? Sign in</a>';
  const dismiss = () => { try { localStorage.setItem(storageKey, String(Date.now() + 30 * 86400000)); } catch { /* No tracking cookies. */ } panel.remove(); document.removeEventListener('keydown', escape); };
  const escape = (event) => { if (event.key === 'Escape') dismiss(); };
  panel.querySelector('button').addEventListener('click', dismiss);
  panel.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    try { sessionStorage.setItem('dc_club_signup_email', panel.querySelector('input').value.trim()); } catch { /* Signup still works without prefill. */ }
    dismiss(); location.assign('/account.html?signup=1');
  });
  document.addEventListener('keydown', escape); document.body.append(panel);
  try { sessionStorage.setItem('dc_club_invite_seen', '1'); } catch { /* Optional preference. */ }
}
if (supportedPage && !suppressed()) {
  timer = setTimeout(invite, 15000);
  window.addEventListener('pagehide', () => clearTimeout(timer), { once: true });
}
