import { readFile } from 'node:fs/promises';

const read = (name) => readFile(new URL(`../../data/${name}`, import.meta.url), 'utf8');
const baseline = JSON.parse(await read('ebay-inventory-update-2026-11-02.json'));
export const winterUpdate = JSON.parse(await read('winter-wonderland-update-2026-11-09.json'));
export const novemberUpdate = JSON.parse(await read('ebay-inventory-update-2026-11-09.json'));
export const november18Update = JSON.parse(await read('ebay-inventory-update-2026-11-18.json'));
export const currentListingId = (id) => {
  const previous = winterUpdate.previousIds.includes(id) ? winterUpdate.id : novemberUpdate.relistings[id] || id;
  return november18Update.relistings[previous] || previous;
};
export const november16Update = JSON.parse(await read('ebay-inventory-update-2026-11-16.json'));
export const november9Snapshot = baseline.activeSnapshot
  .filter(([id]) => !novemberUpdate.removedIds.includes(id))
  .map(([id, price, quantity]) => (
  winterUpdate.previousIds.includes(id)
    ? [winterUpdate.id, winterUpdate.ebayPriceCents, winterUpdate.quantity]
    : [novemberUpdate.relistings[id] || id, price, novemberUpdate.quantityChanges[novemberUpdate.relistings[id] || id] ?? quantity]
  )).concat(novemberUpdate.additions);
export const november20Update = JSON.parse(await read('ebay-inventory-update-2026-11-20.json'));
export const november24Update = JSON.parse(await read('ebay-inventory-update-2026-11-24.json'));
export const december9Update = JSON.parse(await read('ebay-inventory-update-2026-12-09.json'));
export const december9Snapshot = november24Update.activeSnapshot
  .filter(([id]) => !december9Update.confirmedSoldOut.includes(id) && id !== december9Update.removedButNotSold.id)
  .map(([id, price, quantity]) => [id, price, id === december9Update.relisted.websiteId
    ? december9Update.relisted.quantity
    : december9Update.stockChanges.find((row) => row.id === id)?.to ?? quantity])
  .concat(december9Update.newListings.map(({ id, ebayPriceCents, quantity }) => [id, ebayPriceCents, quantity]));
export const december10Update = JSON.parse(await read('ebay-inventory-update-2026-12-10.json'));
export const december14Update = JSON.parse(await read('ebay-inventory-update-2026-12-14.json'));
export const december16Update = JSON.parse(await read('ebay-inventory-update-2026-12-16.json'));
export const december18Update = JSON.parse(await read('ebay-inventory-update-2026-12-18.json'));
export const currentSnapshot = december18Update.listings
  .filter(([id]) => !december18Update.policyRemovedNotSold.includes(id))
  .map(([id, quantity, price]) => [id === december9Update.relisted.ebayItemId ? december9Update.relisted.websiteId : id, price, quantity]);
