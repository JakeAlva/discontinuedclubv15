import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { catalog, directPriceCents, maxQuantity } from '../lib/store-catalog.mjs';
import { soldItems } from '../scripts/sold-data.mjs';

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const find = (id) => catalog.find((item) => item.id === id);
const slug = (item) => `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${item.id}`;

test('December 18 additions retain quantities and the existing website discount', () => {
  for (const [id, quantity, price] of [['407440498334', 2, 771], ['407440482311', 1, 1929], ['407440361988', 1, 6272]]) {
    assert.equal(maxQuantity(find(id)), quantity);
    assert.equal(directPriceCents(find(id)), price);
  }
  assert.equal(maxQuantity(find('407418186033')), 1);
  assert.equal(find('407203121847'), undefined);
  assert.ok(soldItems.some((item) => item.id === '407203121847' && item.soldOut));
  assert.ok(find('406730413999').websiteOnly);
  assert.equal(maxQuantity(find('406730413999')), 5);
});

test('specific jersey styles appear in indexable pages and old links redirect', async () => {
  const redirects = await read('_redirects');
  for (const [id, style] of [['407423733473', 'Centennial Alternate'], ['407423724002', 'Centennial Away'], ['407063808795', 'Centennial Alternate'], ['407063539708', 'Navy Home'], ['407363501696', 'Black Home'], ['407440361988', 'White Away'], ['407151646374', 'Black Alternate'], ['407120051396', 'Maize Alternate'], ['407176877843', 'Black Home'], ['407064096234', 'Blue Home Captain'], ['407086613910', 'Black Home Captain'], ['407418246019', 'Red Home']]) {
    const item = find(id);
    assert.ok(item.name.includes(style));
    const html = await read(`products/${slug(item)}.html`);
    assert.ok(html.includes(style));
    assert.ok(html.includes('application/ld+json'));
    assert.ok(html.includes(`https://discontinuedclub.com/products/${slug(item)}`));
    if (id !== '407440361988') assert.ok(redirects.includes(`/products/${slug(item)} 301`));
  }
});
