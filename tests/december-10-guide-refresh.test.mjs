import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { reports } from '../scripts/journal-data.mjs';
import { monsterArchive, monsterArchiveReviewed, monsterGuideUpdated } from '../scripts/monster-archive.mjs';
import { injectArticleProducts } from '../scripts/blog-commerce.mjs';
import { catalog } from '../lib/store-catalog.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFile(resolve(root, file), 'utf8');
const articleDates = new Map([
  ['ghost-aw-root-beer-energy-drink-permanent-2027', '2026-10-07'],
  ['bloom-strawberry-shortie-release-date-where-to-buy', '2026-10-08'],
  ['is-monster-rio-punch-being-discontinued', '2026-09-11'],
  ['is-monster-ultra-fantasy-ruby-red-being-discontinued', '2026-09-11'],
  ['is-alani-nu-lime-slush-discontinued', '2026-09-11'],
  ['is-alani-lime-slush-coming-back-return-rumor', '2026-10-12']
]);
const pages = [
  'discontinued-monster-energy-flavors.html',
  'discontinued-energy-drink-flavors-2026.html',
  ...[...articleDates.keys()].map((slug) => `journal/${slug}.html`)
];

test('refreshed reports keep their URLs and original publication dates', async () => {
  const sitemap = await read('sitemap-journal.xml');
  for (const [slug, published] of articleDates) {
    const report = reports.find((item) => item.slug === slug);
    assert.equal(report.modifiedDate, '2026-12-10', slug);
    const html = await read(`dist/journal/${slug}.html`);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    assert.equal(graph[0].datePublished, published, slug);
    assert.equal(graph[0].dateModified, '2026-12-10', slug);
    assert.ok(html.includes(`rel="canonical" href="https://discontinuedclub.com/journal/${slug}.html"`));
    assert.ok(sitemap.includes(`${slug}.html</loc><lastmod>2026-12-10`));
    assert.match(html, /Updated December 10, 2026/);
  }
});

test('Monster summary precedes recommendations and retains the entire dated photo archive', async () => {
  const html = await read(`dist/${pages[0]}`);
  assert.equal(monsterGuideUpdated, '2026-12-10');
  assert.equal(monsterArchiveReviewed, '2026-10-09');
  assert.equal((html.match(/data-archive-entry/g) || []).length, monsterArchive.length);
  assert.equal((html.match(/class="monster-entry-photo"/g) || []).length, monsterArchive.length);
  assert.ok(html.indexOf('id="current-status"') < html.indexOf('data-article-products'));
  assert.ok(html.indexOf('data-article-products') < html.indexOf('id="timeline"'));
  assert.match(html, /Historical timeline research last reviewed October 9, 2026/);
  assert.match(html, /not 12 Monster Energy flavors/);
  for (const item of monsterArchive) assert.ok(html.includes(`id="monster-${item.id}"`));
});

test('recommendation placement is idempotent and does not interrupt the guide answer', () => {
  const path = '/discontinued-monster-energy-flavors.html';
  const html = '<header class="monster-history-header">Header</header><section class="guide-summary"><p>Answer</p></section><section id="timeline">Timeline</section>';
  const once = injectArticleProducts(html, path, catalog);
  assert.match(once, /Answer<\/p><\/section><section class="article-products"/);
  assert.equal(injectArticleProducts(once, path, catalog), once);
  assert.match(once, /data-recommended-product="[^"]+" hidden/);
});

test('refreshed pages have working local paths and fragment targets', async () => {
  for (const page of pages) {
    const html = await read(`dist/${page}`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `duplicate IDs in ${page}`);
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:)/.test(href)) continue;
      const [path, fragment] = href.split('#');
      const file = path ? path.split('?')[0].replace(/^\//, '') || 'index.html' : page;
      await access(resolve(root, 'dist', file));
      if (fragment) {
        const target = file === page ? html : await read(`dist/${file}`);
        assert.ok(target.includes(`id="${fragment}"`), `${page}: broken ${href}`);
      }
    }
  }
});

test('product facts are visible and source-linked without claiming a firsthand taste test', async () => {
  for (const slug of [...articleDates.keys()].slice(0, 4)) {
    const report = reports.find((item) => item.slug === slug);
    const html = await read(`dist/journal/${slug}.html`);
    assert.ok(report.facts.length >= 3);
    assert.match(html, /<dl class="article-facts">/);
    for (const [label] of report.facts) assert.ok(html.includes(`<dt>${label}</dt>`));
    assert.ok(report.sources.some((source) => /December 10/.test(source.note)));
  }
  const rio = await read('dist/journal/is-monster-rio-punch-being-discontinued.html');
  assert.match(rio, /not a firsthand taste test/);
});

test('both Lime Slush reports agree on present availability without inventing a permanent return', async () => {
  for (const slug of [...articleDates.keys()].slice(4)) {
    const report = reports.find((item) => item.slug === slug);
    assert.equal(report.statusKey, 'current');
    assert.ok(report.sources.some((source) => source.url === 'https://www.alaninu.com/products/energy-drink-lime-slush'));
    const html = await read(`dist/journal/${slug}.html`);
    assert.match(html, /407347352383/);
    assert.doesNotMatch(html, /no Lime Slush packs available to purchase/);
    assert.match(html, /permanent/i);
  }
  const old = await read('dist/journal/is-alani-nu-lime-slush-discontinued.html');
  assert.match(old, /sold\/alani-nu-lime-slush-12-oz-4-pack-407293533835.html/);
  const guide = await read('dist/discontinued-energy-drink-flavors-2026.html');
  assert.match(guide, /Lime Slush: available from Alani again/);
});
