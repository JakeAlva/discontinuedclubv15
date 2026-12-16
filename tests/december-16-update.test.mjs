import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { findCatalogItem, directPriceCents, maxQuantity, storeConfig } from '../lib/store-catalog.mjs';
import { december14Update, december16Update } from './helpers/current-inventory.mjs';
import { flrt2027Guide, redBull2027ReturnGuide } from '../scripts/december-16-release-guides.mjs';
import { redBullArcticBerryReturnReport } from '../scripts/red-bull-arctic-berry-return-report.mjs';
import { reports } from '../scripts/journal-data.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const bodyFor = (report) => report.sections.flatMap((section) => section.paragraphs).join(' ');

test('December 16 changes only the confirmed Drysdale price and keeps the website discount', () => {
  assert.equal(december16Update.listings.length, 82);
  assert.deepEqual(december16Update.listings, december14Update.listings.map(([id, quantity, price]) => [id, quantity, id === '407176877843' ? 7999 : price]));
  assert.equal(storeConfig.directDiscountPercent, 3.5);
  assert.equal(directPriceCents(findCatalogItem('407176877843')), 7719);
  assert.equal(maxQuantity(findCatalogItem('407176877843')), 1);
  assert.equal(maxQuantity(findCatalogItem('bloom-pear-scare')), 10);
  assert.equal(directPriceCents(findCatalogItem('bloom-pear-scare')), 799);
  assert.ok(findCatalogItem('406738017949').websiteOnly);
});

test('new release articles have working images, internal links and search discovery', async () => {
  for (const report of [flrt2027Guide, redBull2027ReturnGuide]) {
    assert.equal(report.checkedDate, '2026-12-16');
    assert.ok(report.sources.length >= 2);
    assert.ok(bodyFor(report).replace(/<[^>]*>/g, '').split(/\s+/).length > 500);
    for (const image of [report.image, ...report.sections.filter((section) => section.image).map((section) => section.image.src)]) {
      await access(new URL(`dist/${image}`, root));
    }
    for (const related of report.relatedSlugs) assert.ok(reports.some((item) => item.slug === related), related);
    for (const [, href] of bodyFor(report).matchAll(/href="(?!https?:)([^"#]+)"/g)) {
      const url = new URL(href, 'https://discontinuedclub.com/');
      await access(new URL(`dist${url.pathname}`, root));
    }
    for (const file of ['dist/index.html', 'dist/blog.html', 'dist/assets/journal-index.json', 'dist/sitemap-journal.xml']) {
      assert.ok((await read(file)).includes(report.slug), file);
    }
    const html = await read(`dist/journal/${report.slug}.html`);
    assert.ok(html.includes(`<link rel="canonical" href="https://discontinuedclub.com/journal/${report.slug}.html">`));
    assert.match(html, /index, follow/);
    assert.match(html, /"datePublished":"2026-12-16"/);
    assert.doesNotMatch(html, /undefined|data-add-to-cart/);
  }
  assert.equal(redBull2027ReturnGuide.statusKey, 'rumor');
  assert.match(bodyFor(redBull2027ReturnGuide), /not a date we independently confirmed/);
  assert.match(redBull2027ReturnGuide.caption, /not verified packaging/);
});

test('Arctic Berry refresh preserves its publication date and offers requests without stock claims', async () => {
  const html = await read(`dist/journal/${redBullArcticBerryReturnReport.slug}.html`);
  assert.match(html, /"datePublished":"2026-10-19"/);
  assert.match(html, /"dateModified":"2026-12-16"/);
  assert.match(html, /Notify me when back in stock/);
  assert.match(html, /not a reservation/);
  assert.match(html, /Where to Find It/);
  assert.match(html, /previously sold/);
  for (const [, href] of bodyFor(redBullArcticBerryReturnReport).matchAll(/href="(sold\/[^"#]+)"/g)) await access(new URL(`dist/${href}`, root));
});
