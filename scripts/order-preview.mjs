import { createOrderService, OrderError } from '../lib/orders.mjs';
import { createOrderHandlers, orderJson } from '../lib/order-http.mjs';
import { createClubService } from '../lib/club.mjs';
import { createClubHandlers } from '../lib/club-http.mjs';
import { clubCart } from '../lib/club-runtime.mjs';

// Local-only fixtures. This module is not copied to dist or imported by Functions.
export async function startOrderPreview(origin) {
  const records = new Map();
  let version = 0;
  const store = {
    async get(key) { return structuredClone(records.get(key)?.data || null); },
    async getWithMetadata(key) { return structuredClone(records.get(key) || null); },
    async setJSON(key, data, options = {}) {
      const previous = records.get(key);
      if ((options.onlyIfNew && previous) || (options.onlyIfMatch && options.onlyIfMatch !== previous?.etag)) return { modified: false };
      const etag = `"${++version}"`; records.set(key, { etag, data: structuredClone(data) }); return { modified: true, etag };
    },
    async *list({ prefix }) { yield { blobs: [...records.keys()].filter((key) => key.startsWith(prefix)).map((key) => ({ key })) }; }
  };
  const service = createOrderService({ store });
  const previewIdentity = async (request) => {
    const token = request.headers.get('authorization');
    if (!['Bearer local-preview-session', 'Bearer local-new-member'].includes(token)) throw new OrderError('Sign in to the preview.', 401);
    return { email: token.endsWith('new-member') ? 'new-member@example.test' : 'sample-buyer@example.test' };
  };
  const club = createClubService({ store, stripe: {}, getOrders: async (email) => (await service.list({ email })).orders });
  const created = Math.floor(Date.now() / 1000) - 86400;
  for (let i = 0; i < 3; i++) {
    await service.save({
      id: `cs_live_PREVIEWONLY${i}`, reference: `PREVIEW${i}`, created: created - i * 86400,
      email: 'sample-buyer@example.test', name: 'Sample customer - not a real order',
      shipping: { line1: 'Example address', city: 'Example city', state: 'IL', postal_code: '00000', country: 'US' },
      currency: 'usd', total: 2099, subtotal: 1598, shippingTotal: 501, taxTotal: 0,
      paymentStatus: i === 2 ? 'refunded' : 'paid', refunded: i === 2 ? 2099 : 0,
      paymentIntentId: `pi_PREVIEWONLY${i}`, checkedAt: new Date().toISOString(),
      initialFulfillment: i === 1 ? 'unconfirmed' : 'awaiting_shipment',
      items: [{ name: 'Bloom Energy Pear Scare - sample order', quantity: 2, amount: 1598, productId: 'bloom-pear-scare' }]
    });
  }
  const handlers = createOrderHandlers({
    service: () => service, origins: [origin], adminKey: () => 'local-preview-orders-admin-not-secret',
    authenticate: previewIdentity,
    members: club.members,
    sync: async () => ({ imported: 3, after: null }),
    verifyPayment: async (order) => ({ paymentStatus: order.paymentStatus, refunded: order.refunded })
  });
  const js = (body) => new Response(body, { headers: { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' } });
  return new Map([
    ['/preview-mobile.html', (request) => {
      const page = new URL(request.url).searchParams.get('admin') === '1' ? 'orders-admin.html' : 'account.html';
      return new Response(`<!doctype html><html><head><title>Local mobile viewport test</title></head><body style="margin:0;background:#e6e8e3"><iframe title="390px storefront preview" src="/${page}" style="display:block;border:0;width:390px;height:844px;background:white"></iframe></body></html>`, { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' } });
    }],
    ['/.netlify/functions/order-admin', handlers.admin],
    ['/.netlify/functions/customer-orders', handlers.customer],
    ['/.netlify/functions/club', createClubHandlers({ service: club, origins: [origin], authenticate: previewIdentity, cart: clubCart })],
    ['/.netlify/functions/account-config', () => orderJson({ enabled: true, publishableKey: 'local-preview-not-a-real-key', frontendOrigin: origin })],
    ['/npm/@clerk/ui@1/dist/ui.browser.js', () => js('window.__internal_ClerkUICtor = {};')],
    ['/npm/@clerk/clerk-js@6/dist/clerk.browser.js', () => js(`
      const listeners = [];
      window.Clerk = {
        session: null,
        async load() {
          const notice = document.createElement('p');
          notice.textContent = 'LOCAL PREVIEW: Sample orders and simulated sign-in. No payments or emails.';
          notice.style.cssText = 'padding:12px;background:#fff2cc;color:#342d11;margin:0;text-align:center';
          document.body.prepend(notice);
        },
        addListener(callback) { listeners.push(callback); },
        mountSignIn(host) {
          const button = document.createElement('button'); button.className = 'btn btn-dark'; button.textContent = 'Preview sign-in';
          button.onclick = () => { this.session = { id: 'local-preview', getToken: async () => 'local-preview-session' }; listeners.forEach((callback) => callback()); };
          const first = document.createElement('button'); first.className = 'btn btn-light'; first.textContent = 'Preview new member';
          first.onclick = () => { this.session = { id: 'local-new-member', getToken: async () => 'local-new-member' }; listeners.forEach((callback) => callback()); };
          host.replaceChildren(button, first);
        },
        mountSignUp(host) { this.mountSignIn(host); },
        unmountSignIn(host) { host.replaceChildren(); },
        unmountSignUp(host) { host.replaceChildren(); },
        mountUserButton() {}, unmountUserButton() {},
        async signOut() { this.session = null; listeners.forEach((callback) => callback()); }
      };
    `)]
  ]);
}
