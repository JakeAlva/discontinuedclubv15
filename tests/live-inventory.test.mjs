import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import inventoryHandler, { readInventory } from '../netlify/functions/inventory.mjs';
import { directPriceCents, priceLookupKey } from '../lib/store-catalog.mjs';

const item = { id: '407329572793', name: 'Voodoo Vanilla', price: '$12.99', maxQuantity: 6 };
const otherItem = { id: 'other-product', name: 'Another product', price: '$100.00', maxQuantity: 3 };
const price = (candidate, stock, active = true) => ({
  lookup_key: priceLookupKey(candidate), currency: 'usd', unit_amount: directPriceCents(candidate),
  product: { active, metadata: { dc_stock: String(stock), dc_sale_sessions: 'private_session' } }
});
const stripe = (data) => ({ prices: { list: async () => ({ data, has_more: false }) } });

test('public inventory uses current Stripe stock, including zero, without leaking metadata', async () => {
  assert.deepEqual(await readInventory(stripe([price(item, 5)]), [item]), [{ id: item.id, quantity: 5 }]);
  assert.deepEqual(await readInventory(stripe([price(item, 0)]), [item]), [{ id: item.id, quantity: 0 }]);
  assert.deepEqual(await readInventory(stripe([price(item, 5, false)]), [item]), [{ id: item.id, quantity: 0 }]);
});

test('unconfigured, invalid, or mismatched stock never falls back to static availability', async () => {
  for (const data of [[], [price(item, 'invalid')], [{ ...price(item, 5), currency: 'eur' }], [{ ...price(item, 5), unit_amount: 1 }]]) {
    assert.deepEqual(await readInventory(stripe(data), [item]), [{ id: item.id, quantity: null }]);
  }
  assert.deepEqual(await readInventory(stripe([]), [{ ...item, directCheckoutEnabled: false }]), []);
});

test('inventory reads every listing in ten-key batches and rejects incomplete results', async () => {
  const items = Array.from({ length: 24 }, (_, i) => ({ ...item, id: String(i) }));
  const sizes = [];
  const client = { prices: { list: async ({ lookup_keys }) => {
    sizes.push(lookup_keys.length);
    return { data: items.filter((candidate) => lookup_keys.includes(priceLookupKey(candidate))).map((candidate) => price(candidate, 3)), has_more: false };
  } } };
  const result = await readInventory(client, items);
  assert.deepEqual(sizes, [10, 10, 4]);
  assert.equal(result.length, 24);
  assert.ok(result.every((entry) => entry.quantity === 3));
  await assert.rejects(readInventory({ prices: { list: async () => ({ data: [], has_more: true }) } }, [item]), /incomplete/);
});

test('inventory endpoint is read-only and does not cache failure responses', async () => {
  const post = await inventoryHandler(new Request('https://discontinuedclub.com/.netlify/functions/inventory', { method: 'POST' }));
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('cache-control'), 'no-store');
  const key = process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_SECRET_KEY;
  try {
    const response = await inventoryHandler(new Request('https://discontinuedclub.com/.netlify/functions/inventory'));
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  } finally {
    if (key !== undefined) process.env.STRIPE_SECRET_KEY = key;
  }
});

const source = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');

async function storefront(initialCart = []) {
  const listeners = new Map();
  const intervals = [];
  const label = {};
  const arrow = {};
  const badge = { dataset: { stockId: item.id } };
  const feedback = { dataset: { productActionFeedback: item.id } };
  const shippingNote = { hidden: true, textContent: '' };
  const quantityOutput = {};
  const quantityListeners = new Map();
  const decrease = { addEventListener: (event, fn) => quantityListeners.set('decrease', fn) };
  const increase = { addEventListener: (event, fn) => quantityListeners.set('increase', fn) };
  const picker = {
    dataset: { productId: item.id },
    querySelector: (selector) => ({
      '[data-product-quantity]': quantityOutput,
      '[data-product-quantity-decrease]': decrease,
      '[data-product-quantity-increase]': increase
    }[selector]),
    addEventListener: (event, fn) => quantityListeners.set(event, fn),
    dispatchEvent: (event) => quantityListeners.get(event.type)?.()
  };
  const button = {
    parentElement: { querySelector: () => null }, closest: () => null,
    insertAdjacentElement() {},
    dataset: { addToCart: item.id }, classList: { toggle() {} },
    querySelector: (selector) => selector === '[data-add-label]' ? label : arrow,
    setAttribute() {}
  };
  let responseStock = 5;
  let failed = false;
  let stored = JSON.stringify(initialCart);
  const document = {
    createElement: () => ({ dataset: {} }),
    dispatchEvent: (event) => listeners.get(event.type)?.(event),
    hidden: false, referrer: '', body: { dataset: {} },
    getElementById: () => null,
    querySelector: (selector) => selector === `[data-product-order-note="${item.id}"]` ? shippingNote : null,
    querySelectorAll: (selector) => ({
      '[data-add-to-cart]': [button], '[data-stock-id]': [badge], '[data-product-action-feedback]': [feedback],
      '[data-product-order-note]': [shippingNote], '[data-product-quantity-picker]': [picker]
    }[selector] || []),
    addEventListener: (event, fn) => listeners.set(event, fn)
  };
  const window = {
    DC_CATALOG: [item, otherItem], DC_STORE_CONFIG: { directCheckoutEnabled: true },
    location: { pathname: '/', search: '' },
    addEventListener: (event, fn) => listeners.set(event, fn),
    dispatchEvent: (event) => listeners.get(event.type)?.(event),
    setInterval: (fn, ms) => intervals.push({ fn, ms })
  };
  const context = vm.createContext({ window, document, Intl, URLSearchParams, Event, AbortSignal,
    localStorage: { getItem: () => stored, setItem: (key, value) => { stored = value; } },
    fetch: async () => {
      if (failed) throw new Error('offline');
      return { ok: true, json: async () => ({ inventory: [{ id: item.id, quantity: responseStock }, { id: otherItem.id, quantity: 3 }] }) };
    }
  });
  // Expose only for the test VM; production still keeps cart state private in its closure.
  const instrumented = source.replace(/\}\(\)\);\s*$/, 'window.testInventory = { refreshInventory, addToCart, changeCartQuantity, getMaxQuantity, stockLabel, getCart: () => cart }; }());');
  vm.runInContext(instrumented, context);
  await window.testInventory.refreshInventory();
  return { ...window.testInventory, label, badge, feedback, button, listeners, intervals, document,
    shippingNote, quantityOutput, selectAnother: () => quantityListeners.get('increase')(),
    setStored: (value) => { stored = JSON.stringify(value); }, getStored: () => stored,
    setStock: (value) => { responseStock = value; }, setFailed: (value) => { failed = value; }
  };
}

test('storefront refresh changes badges and cart maximum without a rebuild', async () => {
  const site = await storefront();
  assert.equal(site.badge.textContent, '5 available online');
  assert.equal(site.button.disabled, false);
  assert.equal(site.addToCart(item.id, 6).added, 5);
  site.setStock(4);
  await site.refreshInventory();
  assert.equal(site.badge.textContent, '4 available online');
  assert.equal(site.getCart()[0].quantity, 4);
  assert.equal(site.label.textContent, 'Online limit reached');
  assert.match(site.feedback.textContent, /4 units available online/);
});

test('zero stock removes stale cart quantities and disables purchase buttons', async () => {
  const site = await storefront([{ id: item.id, quantity: 6 }]);
  site.setStock(0);
  await site.refreshInventory();
  assert.equal(site.getCart().length, 0);
  assert.equal(site.label.textContent, 'Out of stock');
  assert.equal(site.badge.textContent, 'Out of stock');
  assert.equal(site.button.disabled, true);
  assert.equal(site.addToCart(item.id, 1), null);
});

test('a single online unit is a purchase limit, not a claim about all physical stock', async () => {
  const site = await storefront();
  site.setStock(1);
  await site.refreshInventory();
  assert.equal(site.badge.textContent, '1 available online');
  assert.equal(site.addToCart(item.id, 2).added, 1);
  assert.equal(site.label.textContent, 'In your cart');
  assert.equal(site.button.disabled, true);
  assert.match(site.feedback.textContent, /unit available online/);
  assert.doesNotMatch(site.feedback.textContent, /last|all stock/i);
});

test('lookup failures hide exact counts and block additions, then recover', async () => {
  const site = await storefront();
  site.setFailed(true);
  await site.refreshInventory();
  assert.equal(site.badge.textContent, 'Stock unavailable');
  assert.equal(site.button.disabled, true);
  assert.equal(site.addToCart(item.id, 1), null);
  site.setFailed(false);
  site.setStock(1);
  await site.refreshInventory();
  assert.equal(site.badge.textContent, '1 available online');
  assert.equal(site.button.disabled, false);
});

test('open storefronts refresh every thirty seconds and when returning to the tab', async () => {
  const site = await storefront();
  assert.equal(site.intervals[0].ms, 30000);
  site.setStock(3);
  site.intervals[0].fn();
  await site.refreshInventory();
  assert.equal(site.badge.textContent, '3 available online');
  assert.ok(site.listeners.has('visibilitychange'));
  assert.ok(site.listeners.has('pageshow'));
  assert.ok(site.listeners.has('focus'));
});

test('product shipping progress stays hidden until an item is actually added', async () => {
  const site = await storefront();
  assert.equal(site.shippingNote.hidden, true);
  assert.equal(site.shippingNote.textContent, '');
  site.selectAnother();
  assert.equal(site.quantityOutput.value, 2);
  assert.equal(site.shippingNote.hidden, true);
  assert.equal(site.shippingNote.textContent, '');
  site.addToCart(item.id, 1);
  assert.equal(site.shippingNote.hidden, false);
  assert.equal(site.shippingNote.textContent, 'Your cart is $187.01 away from free standard shipping.');
  site.selectAnother();
  assert.equal(site.shippingNote.textContent, 'Your cart is $187.01 away from free standard shipping.');
});

test('product shipping progress uses the whole saved cart and follows quantity changes', async () => {
  const site = await storefront([{ id: item.id, quantity: 1 }, { id: otherItem.id, quantity: 1 }]);
  assert.equal(site.shippingNote.hidden, false);
  assert.equal(site.shippingNote.textContent, 'Your cart is $87.01 away from free standard shipping.');
  site.changeCartQuantity(item.id, 1);
  assert.equal(site.shippingNote.textContent, 'Your cart is $74.02 away from free standard shipping.');
  site.changeCartQuantity(item.id, -2);
  site.changeCartQuantity(otherItem.id, 1);
  assert.equal(site.shippingNote.textContent, 'Your cart qualifies for free standard shipping.');
  site.changeCartQuantity(otherItem.id, -1);
  assert.equal(site.shippingNote.textContent, 'Your cart is $100.00 away from free standard shipping.');
  site.changeCartQuantity(otherItem.id, -1);
  assert.equal(site.shippingNote.hidden, true);
  assert.equal(site.shippingNote.textContent, '');
});

test('inventory reconciliation clears shipping progress when the cart becomes empty', async () => {
  const site = await storefront([{ id: item.id, quantity: 1 }]);
  site.setStock(0);
  await site.refreshInventory();
  assert.equal(site.shippingNote.hidden, true);
  assert.equal(site.shippingNote.textContent, '');
});

test('cart additions and removals in another tab update local cart state without writing back', async () => {
  const site = await storefront();
  site.setStored([{ id: item.id, quantity: 2 }]);
  const before = site.getStored();
  site.listeners.get('storage')({ key: 'dc_direct_cart_v1' });
  assert.equal(site.getCart()[0].quantity, 2);
  assert.equal(site.label.textContent, 'Add another');
  assert.equal(site.shippingNote.hidden, false);
  assert.equal(site.getStored(), before);
  site.changeCartQuantity(item.id, 1);
  assert.equal(JSON.parse(site.getStored())[0].quantity, 3);
  site.setStored([]);
  site.listeners.get('storage')({ key: null });
  assert.equal(site.getCart().length, 0);
  assert.equal(site.shippingNote.hidden, true);
  assert.equal(site.label.textContent, 'Add to cart');
});

test('cart synchronization ignores unrelated storage and inventory changes notify member totals', async () => {
  const site = await storefront([{ id: item.id, quantity: 1 }]);
  site.setStored([]);
  site.listeners.get('storage')({ key: 'another_key' });
  site.listeners.get('storage')({ key: 'dc_direct_cart_v1', storageArea: {} });
  assert.equal(site.getCart().length, 1);
  let notifications = 0;
  site.listeners.set('dc:cart-updated', () => { notifications++; });
  site.setStock(0);
  await site.refreshInventory();
  assert.equal(notifications, 1);
  assert.equal(site.getCart().length, 0);
});
