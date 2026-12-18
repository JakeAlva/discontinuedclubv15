import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { catalog, categories, directPriceCents, maxQuantity, priceLookupKey } from '../lib/store-catalog.mjs';
import { bloomPopEnergyGuide, liquidDeathTeaEnergyGuide } from '../scripts/december-10-drink-guides.mjs';
import { december10Update } from './helpers/current-inventory.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const item = (id) => catalog.find((entry) => entry.id === id);

test('December 10 audit preserves site exclusives and updates only verified inventory', () => {
  assert.equal(december10Update.listings.length, 83);
  assert.equal(new Set(december10Update.listings.map(([id]) => id)).size, 83);
  assert.equal(maxQuantity(item('407293697579')), 3);
  assert.equal(maxQuantity(item('bloom-pear-scare')), 10);
  assert.equal(directPriceCents(item('bloom-pear-scare')), 799);
  assert.ok(item('bloom-pear-scare').websiteOnly);
  assert.ok(!item('bloom-pear-scare').preorder);
  assert.equal(maxQuantity(item('406738017949')), 1);
  assert.ok(item('406738017949').websiteOnly);
  assert.equal(item('407329572793').ebayItemId, '407413063604');
  assert.equal(categories.all.count, catalog.length);
  assert.equal(categories.apparel.count, catalog.filter((entry) => entry.category === 'apparel').length);
});

test('both Bergeron jerseys retain the direct discount and uniform original-photo assets', async () => {
  for (const [id, size, price, weight] of [['407423733473', 'M', 7237, 32], ['407423724002', '4XL', 7719, 48]]) {
    const jersey = item(id);
    assert.equal(jersey.size, size);
    assert.equal(maxQuantity(jersey), 1);
    assert.equal(directPriceCents(jersey), price);
    assert.equal(jersey.shippingWeightOz, weight);
    assert.equal(jersey.brand, 'Fanatics');
    assert.notEqual(jersey.directCheckoutEnabled, false);
    assert.equal(priceLookupKey(jersey), `dc_${id}_direct`);
    const synced = december10Update.stripeCatalogUpdates.find((entry) => entry.listingId === id);
    assert.equal(synced.directPriceCents, price);
    assert.equal(synced.quantity, 1);
    assert.doesNotMatch(jersey.purchaseNote, /Currently available through our matching eBay listing/);
    for (const folder of ['', 'merchant/', 'branded/']) {
      await access(new URL(`dist/assets/images/listings/${folder}${id}.webp`, root));
    }
  }
  assert.deepEqual(catalog.filter((entry) => entry.directCheckoutEnabled === false).map((entry) => entry.id).sort(),
    ['407321244836']);
  assert.deepEqual(december10Update.pendingStripeApproval, []);
  assert.deepEqual(december10Update.newListingsTemporarilyEbayOnly, []);
});

test('Carnage is described as caffeinated iced tea without changing its established URL', async () => {
  assert.match(item('407039382525').detail, /iced tea/);
  assert.match(item('407039382525').detail, /6-pack/);
  assert.match(await read('dist/products/liquid-death-x-pop-tarts-carnage-407039382525.html'), /iced tea/);
  assert.match(await read('dist/index.html'), /Strawberry toaster-pastry-flavored iced tea/);
});

test('two substantial December 10 guides remain in the journal and sitemap', async () => {
  const blogFiles = (await readdir(new URL('dist/', root))).filter((file) => /^blog(?:-page-\d+)?\.html$/.test(file));
  const blogPages = [];
  for (const file of blogFiles) blogPages.push(await read(`dist/${file}`));
  for (const report of [bloomPopEnergyGuide, liquidDeathTeaEnergyGuide]) {
    assert.equal(report.publishDate, '2026-12-10');
    const body = report.sections.flatMap((section) => section.paragraphs).join(' ');
    assert.ok(body.replace(/<[^>]*>/g, '').split(/\s+/).length >= 600);
    assert.ok(blogPages.some((html) => html.includes(report.slug)), `${report.slug} remains discoverable in blog pagination`);
    for (const file of ['dist/assets/journal-index.json', 'dist/sitemap-journal.xml']) {
      assert.ok((await read(file)).includes(report.slug), file);
    }
    const html = await read(`dist/journal/${report.slug}.html`);
    assert.match(html, /index, follow/);
    assert.match(html, /2026-12-10/);
    const links = new Set([...body.matchAll(/href="(products\/[^"#]+)"/g)].map((match) => match[1]));
    assert.ok(links.size >= 2);
    for (const link of links) await access(new URL(`dist/${link}`, root));
    assert.ok(report.sources.some((source) => !source.url.includes('discontinuedclub.com')));
  }
});
