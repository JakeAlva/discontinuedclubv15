import { access, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { catalog, directPriceCents, formatMoney, maxQuantity, parsePriceCents, shippingQuote, storeConfig } from '../lib/store-catalog.mjs';
import { productBrand, productCondition, productConditionLabel } from '../lib/product-metadata.mjs';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'products');
const publicRoot = 'https://discontinuedclub.com';
const repeatedNames = new Set(catalog.filter((item, index) => catalog.findIndex((candidate) => candidate.name === item.name) !== index).map((item) => item.name));
const searchTitle = (item) => repeatedNames.has(item.name) ? `${item.name} - ${item.detail}` : item.name;
const stripeBadge = '<a class="stripe-badge-link stripe-badge-product" href="https://stripe.com" target="_blank" rel="noopener noreferrer" aria-label="Payments powered by Stripe"><img class="stripe-badge" src="assets/images/powered-by-stripe.svg" alt="Powered by Stripe" width="150" height="34"></a>';
const categoryLabels = {
  drinks: 'Rare drinks',
  apparel: 'Sports & apparel',
  'kids-shoes': "Designer kids' shoes",
  collectibles: 'Collectibles & cards',
  care: 'Personal care',
  home: 'Home & hobby',
  other: 'Other finds'
};
const jerseyGalleryIds = new Set([
  '407064120905',
  '407063808795',
  '407063633707',
  '407063650804',
  '407063463950',
  '407063539708',
  '407117217273',
  '407064096234',
  '407086613910'
]);

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const slug = (item) => `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${item.id}`;
const productUrl = (item) => `${publicRoot}/products/${slug(item)}.html`;
const listingAssetVersion = (item) => item.imageVersion || (item.id === '407134944288' ? '4pack-2' : '38');
const listingImagePath = (item, variant) => `assets/images/listings/${variant}/${item.id}.webp?v=${listingAssetVersion(item)}`;
const galleryImagePath = (item, image) => image.src + (item.imageVersion ? `?v=${item.imageVersion}` : '');
const absoluteListingImage = (item, variant) => `${publicRoot}/${listingImagePath(item, variant)}`;

async function fileExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function galleryMarkup(item, images) {
  const first = images[0];
  const thumbnails = images.length > 1
    ? `<div class="current-gallery-thumbs" aria-label="Product photos">${images.map((image, index) => `<button class="current-gallery-thumb${index === 0 ? ' active' : ''}" type="button" data-product-gallery-src="${image.src}" data-product-gallery-alt="${escapeHtml(image.alt)}" aria-label="Show ${escapeHtml(image.label)}"><img src="${image.src}" alt="" width="1200" height="1200"></button>`).join('')}</div>`
    : '';
  const image = `<img src="${first.src}" alt="${escapeHtml(first.alt)}" width="1200" height="1200" data-product-main-image>`;
  const main = item.category === 'kids-shoes'
    ? `<button class="current-gallery-main current-gallery-zoom" type="button" data-product-zoom aria-label="Magnify product photo" aria-pressed="false" title="Magnify product photo" disabled>${image}<span class="gallery-magnifier" data-product-lens aria-hidden="true"></span><span class="gallery-zoom-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3M8 11h6"></path><path class="gallery-zoom-plus" d="M11 8v6"></path></svg></span></button>`
    : `<div class="current-gallery-main">${image}</div>`;
  return `<div class="current-product-gallery">${main}${thumbnails}</div>`;
}

function relatedProductsMarkup(item) {
  const sameCategory = catalog.filter((candidate) => candidate.id !== item.id && candidate.category === item.category);
  const otherCategories = catalog.filter((candidate) => candidate.id !== item.id && candidate.category !== item.category);
  const related = (item.category === 'kids-shoes' ? sameCategory : [...sameCategory, ...otherCategories]).slice(0, 4);

  return `<section class="product-related" aria-labelledby="related-products-title"><div class="container"><div class="product-related-head"><div><div class="section-kicker">More current inventory</div><h2 id="related-products-title">Keep looking.</h2></div><a class="text-link" href="out-now.html?category=${item.category}">Shop ${categoryLabels[item.category].toLowerCase()} &rarr;</a></div><div class="product-related-grid">${related.map((candidate) => `<article class="product-related-card"><a href="products/${slug(candidate)}.html"><div class="product-related-image"><img src="${listingImagePath(candidate, 'branded')}" alt="${escapeHtml(candidate.name)}" loading="lazy" width="1200" height="1200"></div><div class="product-related-copy"><span>${categoryLabels[candidate.category]}</span><h3>${escapeHtml(candidate.name)}</h3><div><strong>${formatMoney(storeConfig.directCheckoutEnabled && candidate.directCheckoutEnabled !== false ? directPriceCents(candidate) : parsePriceCents(candidate.price))}</strong><b>View item &rarr;</b></div></div></a></article>`).join('')}</div></div></section>`;
}

function pageMarkup(item, images) {
  const directCheckoutEnabled = storeConfig.directCheckoutEnabled === true && item.directCheckoutEnabled !== false;
  const directPrice = directPriceCents(item);
  const ebayPrice = parsePriceCents(item.price);
  const savings = Math.max(0, ebayPrice - directPrice);
  const quantity = maxQuantity(item);
  const stockText = directCheckoutEnabled ? 'Checking stock' : 'See eBay for availability';
  const stockBadge = item.category === 'kids-shoes' ? '' : `<div class="sold-status available" data-stock-id="${item.id}">${stockText}</div>`;
  const freeShippingThreshold = Math.max(1, Number(storeConfig.freeShippingThresholdCents) || 20000);
  const condition = productCondition(item);
  const shipping = shippingQuote(directPrice, [{ item, quantity: 1 }]);
  const description = directCheckoutEnabled
    ? `${item.name}. ${item.detail}. ${item.websiteOnly ? 'Available directly from Discontinued Club.' : 'Buy direct from Discontinued Club or use the matching eBay listing.'}`
    : `${item.name}. ${item.detail}. Available through the matching Discontinued Club eBay listing.`;
  const pricePanel = item.websiteOnly
    ? `<div class="current-price-panel"><span><small>${item.preorder ? 'Preorder price / can' : 'Direct price'}</small><strong>${formatMoney(directPrice)}</strong></span></div><p>Shipping and applicable tax calculated at checkout.</p>`
    : directCheckoutEnabled
    ? `<div class="current-price-panel"><span><small>Direct price</small><strong>${formatMoney(directPrice)}</strong></span><span><small>eBay price</small><s>${escapeHtml(item.price)}</s></span></div>
          <div class="product-savings">Save ${formatMoney(savings)} on the item price when buying direct</div>`
    : `<div class="current-price-panel"><span><small>Available on eBay</small><strong>${escapeHtml(item.price)}</strong></span></div>`;
  const actions = directCheckoutEnabled
    ? `<button class="btn btn-acid purchase-button" type="button" data-add-to-cart="${item.id}" data-add-quantity-source="${item.id}" disabled><span data-add-label>Checking stock</span><span class="purchase-arrow" aria-hidden="true">&rarr;</span></button>${item.websiteOnly ? '' : `<a class="btn btn-light" href="https://www.ebay.com/itm/${item.ebayItemId || item.id}" target="_blank" rel="noopener">Buy on eBay</a>`}`
    : `<a class="btn btn-dark" href="https://www.ebay.com/itm/${item.ebayItemId || item.id}" target="_blank" rel="noopener">Buy on eBay</a><a class="btn btn-light" href="out-now.html">Keep shopping</a>`;
  const quantityControl = !directCheckoutEnabled
    ? '<div class="product-quantity-single"><span>Quantity</span><small>Choose quantity on eBay</small></div>'
    : quantity > 1
    ? `<div class="product-quantity-picker" data-product-quantity-picker data-product-id="${item.id}" data-max="${quantity}"><span>Quantity</span><div class="product-quantity-control"><button type="button" data-product-quantity-decrease aria-label="Decrease quantity" disabled>&minus;</button><output data-product-quantity aria-live="polite">1</output><button type="button" data-product-quantity-increase aria-label="Increase quantity" disabled>+</button></div><small data-stock-id="${item.id}">${stockText}</small></div>`
    : `<div class="product-quantity-single"><span>Quantity</span><strong>1</strong><small data-stock-id="${item.id}">${stockText}</small></div>`;
  const detailBand = item.preorder
    ? `<div><strong>Paid preorder</strong><span>Payment is collected when you order.</span>${stripeBadge}</div><div><strong>Expected shipment</strong><span>${item.preorder.shipDateLabel}, subject to the incoming delivery. This is not a delivery date.</span></div><div><strong>Separate shipment</strong><span>Place in-stock products in a separate order.</span></div><div><strong>Need to cancel?</strong><span>Email jacob@discontinuedclub.com before shipment. If delayed, we will contact you with an updated date and cancellation/refund options.</span></div>`
    : directCheckoutEnabled
    ? `<div><strong>Secure direct checkout</strong><span>Payment details stay on a secure hosted checkout.</span>${stripeBadge}</div><div><strong>Weight-based shipping</strong><span>Shipping adjusts for heavier carts and becomes free at a ${formatMoney(freeShippingThreshold)} item subtotal, before tax.</span></div><div><strong>Fast handling</strong><span>Orders before 12 PM Central are prepared for same-day carrier drop-off whenever possible.</span></div><div><strong>30-day return window</strong><span>Eligible items may be returned by mail under the posted return policy.</span></div>`
    : `<div><strong>Available on eBay</strong><span>Purchase from the matching Discontinued Club listing.</span></div><div><strong>Check the full listing</strong><span>Shipping, delivery and returns are shown on eBay before purchase.</span></div><div><strong>Listing photo</strong><span>Review the pictured product and the condition notes before ordering.</span></div>`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description,
    image: [absoluteListingImage(item, 'merchant'), ...(item.gallery || []).map((image) => `${publicRoot}/${galleryImagePath(item, image)}`)],
    sku: item.id,
    brand: { '@type': 'Brand', name: productBrand(item) },
    itemCondition: `https://schema.org/${condition === 'used' ? 'UsedCondition' : 'NewCondition'}`,
    category: categoryLabels[item.category],
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: ((directCheckoutEnabled ? directPrice : ebayPrice) / 100).toFixed(2),
      availability: item.preorder ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
      ...(item.preorder ? { availabilityStarts: `${item.preorder.shipDate}T00:00:00-06:00` } : {}),
      url: productUrl(item),
      seller: { '@type': 'Organization', name: 'Discontinued Club' },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
        shippingRate: { '@type': 'MonetaryAmount', value: (shipping.amountCents / 100).toFixed(2), currency: 'USD' }
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'US',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 30,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnShippingFees'
      }
    }
  };

  if (item.color) schema.color = item.color;
  if (item.mpn) schema.mpn = item.mpn;
  if (item.size) schema.size = { '@type': 'SizeSpecification', name: item.size, sizeSystem: `https://schema.org/WearableSizeSystem${item.sizeSystem}` };

  if (!directCheckoutEnabled) {
    schema.offers.url = `https://www.ebay.com/itm/${item.ebayItemId || item.id}`;
    delete schema.offers.shippingDetails;
    delete schema.offers.hasMerchantReturnPolicy;
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="../">
  <title>${escapeHtml(searchTitle(item))} | Discontinued Club</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${productUrl(item)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:site_name" content="Discontinued Club">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${escapeHtml(searchTitle(item))} | Discontinued Club">
  <meta property="og:description" content="${escapeHtml(item.detail)}">
  <meta property="og:url" content="${productUrl(item)}">
  <meta property="og:image" content="${absoluteListingImage(item, 'merchant')}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${absoluteListingImage(item, 'merchant')}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/style.css?v=45">
  <link rel="stylesheet" href="assets/reviews.css?v=1">
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
</head>
<body class="product-page" data-page="shop">
  <div id="site-header"></div>
  <main>
    <nav class="breadcrumb-band" aria-label="Breadcrumb"><div class="container breadcrumbs"><a href="index.html">Home</a><span>/</span><a href="out-now.html">Shop</a><span>/</span><a href="out-now.html?category=${item.category}">${categoryLabels[item.category]}</a><span>/</span><span>${escapeHtml(item.name)}</span></div></nav>
    <section class="current-product-section">
      <div class="container current-product-layout">
        ${galleryMarkup(item, images)}
        <div class="current-product-copy">
          ${stockBadge}
          <div class="product-category">${categoryLabels[item.category]}</div>
          <h1>${escapeHtml(item.name)}</h1>
          <p class="current-product-lead">${escapeHtml(item.detail)}.</p>
          <div class="product-purchase-panel">
            <div class="product-purchase-heading"><span>${directCheckoutEnabled ? 'Buy direct' : 'Buy on eBay'}</span><strong>${directCheckoutEnabled ? 'Secure checkout' : 'Our matching listing'}</strong></div>
            ${pricePanel}
            ${item.preorder ? `<div class="preorder-notice"><strong>PREORDER - Expected to ship ${item.preorder.shipDateLabel}</strong><p>Pay now to reserve your can. Arrival is expected by November 28; shipment depends on that delivery. Order separately from in-stock products.</p></div>` : ''}
            ${directCheckoutEnabled ? `<div class="product-order-note" data-product-order-note="${item.id}" role="status" hidden></div>` : '<div class="product-order-note">Shipping and returns follow the eBay listing.</div>'}
            <div class="product-purchase-row">
              ${quantityControl}
              <div class="current-product-actions">${actions}</div>
            </div>
            ${directCheckoutEnabled ? `<p class="product-action-feedback" data-product-action-feedback="${item.id}" role="status" aria-live="polite">Checking current availability.</p>` : ''}
          </div>
          <div class="current-product-notes">
            <div class="current-product-note"><strong>Condition</strong><span>${escapeHtml(item.condition || productConditionLabel(item))}</span></div>
            ${item.sizeLabel ? `<div class="current-product-note"><strong>Size</strong><span>${escapeHtml(item.sizeLabel)}</span></div>` : ''}
            ${item.color ? `<div class="current-product-note"><strong>Color</strong><span>${escapeHtml(item.color)}</span></div>` : ''}
            <div class="current-product-note"><strong>Availability</strong><span data-stock-id="${item.id}">${stockText}</span></div>
            <div class="current-product-note"><strong>Returns</strong><span>${directCheckoutEnabled ? '<a href="shipping-returns.html#returns">30-day window on eligible items</a>' : 'See the eBay listing'}</span></div>
          </div>
          ${item.purchaseNote ? `<p class="current-product-lead product-purchase-disclosure">${escapeHtml(item.purchaseNote)}</p>` : ''}
          <div class="product-sku">Item ID ${item.id}</div>
        </div>
      </div>
    </section>
    <section class="product-detail-band"><div class="container product-detail-grid">${detailBand}</div></section>
    <section class="reviews-band" aria-labelledby="product-reviews-title"><div class="container" data-reviews data-review-product="${item.id}"><div class="reviews-top"><h2 id="product-reviews-title">${item.category === 'drinks' ? 'Flavor reviews' : 'Product reviews'}</h2><a class="text-link" href="reviews.html">Reviews of Discontinued Club &rarr;</a></div><div class="reviews-summary" data-review-summary role="status">Loading reviews...</div><div class="reviews-list" data-review-list></div><button class="btn btn-light reviews-load" type="button" data-review-more hidden>Load more reviews</button><noscript><p>JavaScript is needed to load customer reviews.</p></noscript></div></section>
    ${relatedProductsMarkup(item)}
  </main>
  <div id="site-footer"></div>
  ${directCheckoutEnabled ? `<div class="mobile-product-bar" aria-label="Quick purchase"><div><small>Direct price</small><strong>${formatMoney(directPrice)}</strong></div><button class="btn btn-acid purchase-button" type="button" data-add-to-cart="${item.id}" data-add-quantity-source="${item.id}" disabled><span data-add-label>Checking stock</span><span class="purchase-arrow" aria-hidden="true">&rarr;</span></button></div>` : ''}
  <script src="assets/catalog.js?v=45"></script>
  <script src="assets/app.js?v=45"></script>
  <script type="module" src="assets/reviews.mjs?v=1"></script>
</body>
</html>
`.replace(/\n(?:[\t ]*\n)+/g, '\n').replace(/[\t ]+$/gm, '');
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const item of catalog) {
  const images = [{
    src: listingImagePath(item, 'branded'),
    alt: `${item.name} - Discontinued Club listing view`,
    label: 'listing view'
  }];
  for (const image of item.gallery || []) {
    images.push({ ...image, src: galleryImagePath(item, image), alt: `${item.name} - ${image.label}` });
  }
  if (jerseyGalleryIds.has(item.id)) {
    images.push({
      src: listingImagePath(item, 'merchant'),
      alt: `${item.name} actual front photo`,
      label: 'actual front photo'
    });
    const backPath = resolve(root, `assets/images/listings/backs/${item.id}.webp`);
    if (await fileExists(backPath)) {
      images.push({
        src: `assets/images/listings/backs/${item.id}.webp`,
        alt: `${item.name} actual back photo`,
        label: 'actual back photo'
      });
    }
  }
  await writeFile(resolve(output, `${slug(item)}.html`), pageMarkup(item, images));
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${catalog.map((item) => `  <url><loc>${productUrl(item)}</loc><priority>0.8</priority></url>`).join('\n')}
</urlset>
`;
await writeFile(resolve(root, 'sitemap-products.xml'), sitemap);

console.log(`Generated ${catalog.length} current product pages and sitemap-products.xml.`);
