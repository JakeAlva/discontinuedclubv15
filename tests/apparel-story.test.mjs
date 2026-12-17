import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import sharp from 'sharp';
import { clubApparelStory as story } from '../scripts/discontinued-club-apparel-story.mjs';
import { reports } from '../scripts/journal-data.mjs';
import { selectReports, statuses, readState } from '../assets/journal-library.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');

test('apparel feature includes exactly the approved three tees and hoodie', async () => {
  assert.equal(story.kind, 'brand-story');
  assert.equal(story.checkedDate, '2026-12-16');
  const garments = story.sections.filter((section) => section.gallery);
  assert.deepEqual(garments.map((section) => section.id), ['camo-tee', 'guitar-tee', 'car-tee', 'mascot-hoodie']);
  assert.deepEqual(garments.map((section) => section.gallery.length), [1, 2, 2, 1]);
  assert.deepEqual(garments.filter((section) => section.plainBack).map((section) => section.id), ['camo-tee', 'mascot-hoodie']);
  const views = garments.flatMap((section) => section.gallery);
  assert.equal(new Set(views.map((view) => view.src)).size, 6);
  for (const view of views) {
    await access(new URL(`dist/${view.src}`, root));
    const metadata = await sharp(new URL(view.src, root).pathname).metadata();
    assert.equal(metadata.width, view.width);
    assert.equal(metadata.height, view.height);
    assert.ok(view.alt.length > 35);
    assert.match(view.caption, /^(Front|Back):/);
  }
  const html = await read(`dist/journal/${story.slug}.html`);
  assert.equal([...html.matchAll(/class="apparel-gallery(?: apparel-gallery-single)?"/g)].length, 4);
  assert.equal([...html.matchAll(/class="apparel-back-note"/g)].length, 2);
  assert.match(html, /not photographs of the samples/);
  assert.match(html, /no clothing sale or preorder/i);
  assert.doesNotMatch(html, /token=|tracking_token|artworks\/\d|R\d{9}|data-add-to-cart|U\.S\. conclusion|normal U\.S\. distribution/);
});

test('brand story is crawlable, linked, dated and correctly attributed', async () => {
  const html = await read(`dist/journal/${story.slug}.html`);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const article = schema['@graph'].find((entry) => entry['@type'] === 'Article');
  assert.equal(article.author.name, 'Discontinued Club');
  assert.equal(article.datePublished, '2026-12-16');
  assert.equal(article.dateModified, '2026-12-17');
  assert.equal(article.mainEntityOfPage, `https://discontinuedclub.com/journal/${story.slug}.html`);
  assert.match(html, /index, follow, max-image-preview:large/);
  assert.doesNotMatch(html, /undefined|\[object Object\]/);
  for (const file of ['dist/index.html', 'dist/blog.html', 'dist/about.html', 'dist/assets/journal-index.json', 'dist/sitemap-journal.xml']) {
    assert.ok((await read(file)).includes(story.slug), file);
  }
  for (const [, href] of html.matchAll(/href="(?!https?:)([^"#]+)"/g)) {
    const url = new URL(href, 'https://discontinuedclub.com/');
    await access(new URL(`dist${url.pathname}`, root));
  }
  assert.ok(reports.includes(story));
  for (const slug of story.relatedSlugs) assert.ok(reports.some((report) => report.slug === slug));
});

test('sample-stage update distinguishes physical clothing from proof images', async () => {
  assert.equal(story.statusLabel, 'Sample stage');
  assert.match(story.deck, /physical samples in hand/);
  assert.match(story.deck, /testing suppliers/);
  assert.match(story.cardCopy, /Physical samples are here/);
  const html = await read(`dist/journal/${story.slug}.html`);
  assert.match(html, /<h1>Discontinued Club T-Shirts & Hoodie: The Sample Stage<\/h1>/);
  assert.match(html, /id="sample-stage"/);
  assert.match(html, /Updated December 17, 2026/);
  assert.match(html, /We have physical clothing samples in hand/);
  assert.match(html, /not a finished retail collection or an open preorder/);
  assert.match(html, /supplier and quality testing are still underway/);
  for (const file of ['dist/index.html', 'dist/blog.html']) {
    assert.ok((await read(file)).includes(story.cardCopy), file);
  }
});

test('brand features have their own filter, not a false in-stock status', async () => {
  assert.ok(statuses.some(([value]) => value === 'feature'));
  const index = JSON.parse(await read('assets/journal-index.json'));
  const state = readState(new URL('https://discontinuedclub.com/blog.html?status=feature'));
  assert.equal(state.status, 'feature');
  const results = selectReports(index, state);
  assert.equal(results.total, 1);
  assert.equal(results.items[0].slug, story.slug);
  assert.equal(selectReports(index, { ...state, status: 'current' }).items.some((report) => report.slug === story.slug), false);
});
