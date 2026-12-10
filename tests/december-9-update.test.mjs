import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { catalog, storeConfig, directPriceCents, maxQuantity, priceLookupKey } from '../lib/store-catalog.mjs';
import { serializeCatalogModule } from '../lib/catalog-file.mjs';
import { browsableSoldItems } from '../lib/browse-catalog.mjs';
import { seasonalDrinkGiftGuide, decemberHockeyJerseys, pearScareInStock } from '../scripts/december-shop-journal.mjs';

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');
const item = (id) => catalog.find((entry) => entry.id === id);

test('December jerseys use the replacement fixed-price listing and existing direct discount', () => {
  for (const [id, quantity] of [['407422851171', 1], ['407418246019', 1], ['407418186033', 2]]) {
    assert.equal(maxQuantity(item(id)), quantity);
    assert.equal(directPriceCents(item(id)), 6754);
    assert.equal(priceLookupKey(item(id)), `dc_${id}_direct`);
  }
  assert.equal(item('407422713726'), undefined);
});

test('Pear Scare is regular stock and the policy-removed Dew is not treated as sold', () => {
  const pear = item('bloom-pear-scare');
  assert.equal(maxQuantity(pear), 10);
  assert.equal(directPriceCents(pear), 799);
  assert.ok(pear.websiteOnly);
  assert.ok(!pear.preorder);
  const dew = item('406738017949');
  assert.ok(dew.websiteOnly);
  assert.equal(maxQuantity(dew), 1);
  assert.ok(!browsableSoldItems().some((entry) => entry.id === dew.id));
});

test('Voodoo keeps its website identity while linking to the new eBay listing', () => {
  const voodoo = item('407329572793');
  assert.equal(voodoo.ebayItemId, '407413063604');
  assert.equal(maxQuantity(voodoo), 6);
  const context = { module: { exports: {} } };
  runInNewContext(serializeCatalogModule([voodoo], storeConfig), context);
  assert.equal(context.module.exports.catalog[0].ebayItemId, '407413063604');
  assert.equal(context.module.exports.catalog[0].id, '407329572793');
});

test('Matthews remains indexable with a restock request and no purchase button', async () => {
  const matthews = browsableSoldItems().find((entry) => entry.id === '407418234464');
  assert.ok(matthews);
  const html = await read(`dist/sold/${matthews.slug}.html`);
  assert.match(html, /OutOfStock/);
  assert.match(html, /Notify me when back in stock/);
  assert.doesNotMatch(html, /data-add-to-cart/);
  assert.ok((await read('dist/sitemap-sold.xml')).includes(matthews.slug));
});

test('three dated editions publish honestly on December 9 and remain discoverable', async () => {
  const journal = await read('dist/assets/journal-index.json');
  for (const [report, day] of [[seasonalDrinkGiftGuide, '07'], [decemberHockeyJerseys, '08'], [pearScareInStock, '09']]) {
    assert.equal(report.editionDate, `2026-12-${day}`);
    assert.equal(report.publishDate, '2026-12-09');
    assert.ok(report.sections.flatMap((section) => section.paragraphs).join(' ').split(/\s+/).length >= 600);
    assert.ok(journal.includes(report.slug));
    assert.match(await read(`dist/journal/${report.slug}.html`), /index, follow/);
  }
});

test('the exact mascot is limited to the homepage and About brand sections', async () => {
  for (const file of ['dist/index.html', 'dist/about.html']) {
    const html = await read(file);
    assert.equal(html.split('src="assets/images/discontinued-club-mascot.png"').length - 1, 1);
  }
  assert.doesNotMatch(await read('dist/out-now.html'), /discontinued-club-mascot\.png/);
});
