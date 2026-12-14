import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { catalog, categories, findCatalogItem, directPriceCents, maxQuantity, storeConfig } from '../lib/store-catalog.mjs';
import { browsableSoldItems } from '../lib/browse-catalog.mjs';
import { december10Update, december14Update } from './helpers/current-inventory.mjs';
import { monster2027Guide, bajaBerrySolGuide } from '../scripts/december-14-release-guides.mjs';
import { reports } from '../scripts/journal-data.mjs';
import createCheckout from '../netlify/functions/create-checkout.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const soldId = '407205665076';
const soldSlug = `monster-juice-strawberry-lemonade-${soldId}.html`;

test('December 14 reconciles all eBay rows and preserves site-only inventory and discount', () => {
  assert.equal(december14Update.listings.length, 82);
  const sorted = (rows) => [...rows].sort(([a], [b]) => a.localeCompare(b));
  assert.deepEqual(sorted(december14Update.listings), sorted(december10Update.listings.filter(([id]) => id !== soldId)));
  assert.equal(storeConfig.directDiscountPercent, 3.5);
  assert.equal(catalog.length, 83);
  assert.equal(categories.all.count, 83);
  assert.equal(categories.drinks.count, 41);
  assert.equal(maxQuantity(findCatalogItem('bloom-pear-scare')), 10);
  assert.equal(directPriceCents(findCatalogItem('bloom-pear-scare')), 799);
  assert.ok(findCatalogItem('bloom-pear-scare').websiteOnly);
  assert.ok(!findCatalogItem('bloom-pear-scare').preorder);
  assert.ok(findCatalogItem('406738017949').websiteOnly);
  assert.equal(maxQuantity(findCatalogItem('406738017949')), 1);
});

test('sold Monster can remains discoverable with a restock request and no purchase offer', async () => {
  assert.equal(findCatalogItem(soldId), undefined);
  assert.ok(browsableSoldItems().some((item) => item.id === soldId));
  const html = await read(`dist/sold/${soldSlug}`);
  assert.match(html, /Notify me when back in stock/);
  assert.match(html, /December 11, 2026/);
  assert.match(html, /https:\/\/schema.org\/OutOfStock/);
  assert.doesNotMatch(html, /data-add-to-cart|Buy on eBay/);
  for (const file of ['dist/google-merchant-feed.xml', 'dist/sitemap-products.xml']) {
    assert.ok(!(await read(file)).includes(soldId), file);
  }
  assert.ok((await read('dist/sitemap-sold.xml')).includes(soldSlug));
  assert.ok((await read('dist/_redirects')).includes(`/products/${soldSlug}  /sold/${soldSlug}  301`));
  for (const variant of ['', 'branded/']) await access(new URL(`dist/assets/images/sold/${variant}${soldId}.webp`, root));
  await assert.rejects(access(new URL(`dist/products/${soldSlug}`, root)), { code: 'ENOENT' });
});

test('a stale cart cannot create a Stripe checkout for the sold Monster can', async () => {
  const previous = [process.env.STRIPE_CHECKOUT_ENABLED, process.env.STRIPE_SECRET_KEY];
  process.env.STRIPE_CHECKOUT_ENABLED = 'true';
  process.env.STRIPE_SECRET_KEY = 'sk_test_no_network_should_be_used';
  try {
    const response = await createCheckout(new Request('https://discontinuedclub.com/.netlify/functions/create-checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://discontinuedclub.com' },
      body: JSON.stringify({ items: [{ id: soldId, quantity: 1 }] })
    }));
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /no longer available/i);
  } finally {
    ['STRIPE_CHECKOUT_ENABLED', 'STRIPE_SECRET_KEY'].forEach((key, index) => {
      if (previous[index] === undefined) delete process.env[key]; else process.env[key] = previous[index];
    });
  }
});

test('December 14 articles have real assets, working references, dates and discovery links', async () => {
  for (const report of [monster2027Guide, bajaBerrySolGuide]) {
    assert.equal(report.publishDate, '2026-12-14');
    assert.ok(report.sources.length >= 2);
    const body = report.sections.flatMap((section) => section.paragraphs).join(' ');
    assert.ok(body.replace(/<[^>]*>/g, '').split(/\s+/).length > 500);
    await access(new URL(`dist/${report.image}`, root));
    for (const related of report.relatedSlugs) assert.ok(reports.some((item) => item.slug === related), related);
    for (const href of [...body.matchAll(/href="((?:products|sold)\/[^"#]+)"/g)].map((match) => match[1])) {
      await access(new URL(`dist/${href}`, root));
    }
    for (const file of ['dist/index.html', 'dist/blog.html', 'dist/assets/journal-index.json', 'dist/sitemap-journal.xml']) {
      assert.ok((await read(file)).includes(report.slug), file);
    }
    const html = await read(`dist/journal/${report.slug}.html`);
    assert.match(html, /2026-12-14/);
    assert.match(html, /data-article-products/);
    assert.match(html, /index, follow/);
    assert.doesNotMatch(html, /data-recommended-product="407205665076"/);
    assert.ok(!html.includes('undefined'));
  }
  const baja = bajaBerrySolGuide.sections.flatMap((section) => section.paragraphs).join(' ');
  assert.match(baja, /December 27, 2026/);
  assert.match(baja, /January 4, 2027/);
  assert.match(baja, /cannot establish/);
});
