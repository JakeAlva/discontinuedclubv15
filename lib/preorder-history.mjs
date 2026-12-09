import { findCatalogItem } from './store-catalog.mjs';

// Closed batches remain addressable for late Stripe retries, never for new checkout.
const closedBatches = {
  'bloom-pear-scare': { batch: '2026-11-30', capacity: 12, shipDate: '2026-11-30', shipDateLabel: 'November 30, 2026', closesAt: '2026-11-30T06:00:00Z' }
};

export function findPreorderSettlementItem(id) {
  const item = findCatalogItem(id);
  if (item?.preorder) return item;
  const preorder = Object.hasOwn(closedBatches, id) ? closedBatches[id] : undefined;
  return preorder ? { ...(item || { id }), preorder } : undefined;
}
