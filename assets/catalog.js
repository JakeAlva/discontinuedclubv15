const DC_CATALOG = [
  { id: '407440498334', category: 'drinks', name: 'Gorgie Shirley Splash - 12 oz Single Can', detail: 'One unopened 12 fl oz (354 mL) Shirley Splash sugar-free sparkling energy drink can', condition: 'New', price: '$7.99', image: '407440498334.webp', maxQuantity: 2, brand: 'Gorgie', shippingWeightOz: 16, purchaseNote: 'Each quantity buys one can, not a case. Contact us for the printed best-by date, full ingredient label and current condition photos before purchasing.' },
  { id: '407440482311', category: 'apparel', name: 'adidas Predator GL Match Junior Fingersave Goalkeeper Gloves - Size 4', detail: 'One pair of junior goalkeeper gloves with Fingersave finger support. White with neon green and pink accents, size 4, new with tags', condition: 'New with tags', price: '$19.99', image: '407440482311.webp', maxQuantity: 1, brand: 'adidas', size: '4', color: 'White/Green/Pink', gender: 'unisex', ageGroup: 'kids', shippingWeightOz: 16, purchaseNote: 'Each quantity buys one pair. Review the size and actual listing photos before purchasing.' },
  { id: '407440361988', category: 'apparel', name: 'Fanatics Premium Utah Hockey Club 2024-25 Inaugural Season White Away Jersey - Size 54', detail: 'White away hockey jersey with diagonal UTAH chest lettering and blue and black trim. Fanatics Premium, size 54, new without tags', condition: 'New without tags', price: '$64.99', image: '407440361988.webp', maxQuantity: 1, brand: 'Fanatics', size: '54', sizeSystem: 'US', color: 'White/Blue/Black', gender: 'male', ageGroup: 'adult', shippingWeightOz: 32, purchaseNote: 'Each quantity buys one jersey; the photo shows front and back of the same design. This is the Utah Hockey Club inaugural-season UTAH-lettering design, not the later Mammoth-logo jersey. Not game-worn or player-issued. Contact us for measurements before ordering.' },
  { id: '407423733473', category: 'apparel', name: 'Fanatics Breakaway Boston Bruins Patrice Bergeron #37 Centennial Alternate Jersey - Size M', detail: "One men's Boston Bruins Patrice Bergeron #37 jersey in the cream, gold and brown 2023-24 Centennial alternate design with the 1924 spoked-B crest. Fanatics Breakaway, size M, new", condition: 'New', price: '$74.99', image: '407423733473.webp', maxQuantity: 1, brand: 'Fanatics', size: 'M', sizeSystem: 'US', color: 'Cream/Yellow/Brown', gender: 'male', ageGroup: 'adult', purchaseNote: 'Each quantity buys one jersey; the image shows front and back views of the same design, not two jerseys. Not game-worn or player-issued. Contact us for garment measurements and current condition photos before ordering.' },
  { id: '407423724002', category: 'apparel', name: 'Fanatics Breakaway Boston Bruins Patrice Bergeron #37 Centennial Away Jersey - Size 4XL', detail: "One men's Boston Bruins Patrice Bergeron #37 jersey in the white, black and gold 2023-24 Centennial away design with 100th-anniversary details. Fanatics Breakaway, size 4XL, new", condition: 'New', price: '$79.99', image: '407423724002.webp', maxQuantity: 1, brand: 'Fanatics', size: '4XL', sizeSystem: 'US', color: 'White/Black/Gold', gender: 'male', ageGroup: 'adult', purchaseNote: 'Each quantity buys one jersey; the image shows front and back views of the same design, not two jerseys. Not game-worn or player-issued. Contact us for garment measurements and current condition photos before ordering.' },
  { id: '407422851171', category: 'apparel', name: 'Fanatics Premium Tampa Bay Lightning 2026 Stadium Series Jersey - Size 50', detail: "One blue, light blue and white men's Tampa Bay Lightning jersey with TBL crest and 2026 NHL Stadium Series design. Fanatics Premium, size 50, new", condition: 'New', price: '$69.99', image: '407422851171.webp', maxQuantity: 1, brand: 'Fanatics', size: '50', sizeSystem: 'US', color: 'Blue/Light Blue/White', gender: 'male', ageGroup: 'adult', purchaseNote: 'Each quantity buys one jersey; the photo shows front and back views of the same design. No player customization, game-worn or team-issued provenance is claimed. Contact us for measurements before ordering.' },
  { id: '407418246019', category: 'apparel', name: 'Fanatics Premium Florida Panthers Brandon Montour #62 Red Home Jersey - Size 54', detail: "One red, white, gold and navy men's Florida Panthers jersey with Montour name and number 62. Fanatics Premium, size 54, new", condition: 'New', price: '$69.99', image: '407418246019.webp', maxQuantity: 1, brand: 'Fanatics', size: '54', sizeSystem: 'US', color: 'Red/White/Gold/Navy', gender: 'male', ageGroup: 'adult', purchaseNote: 'Each quantity buys one jersey; the image shows front and back views of the same design. Not game-worn or player-issued. Contact us for measurements or additional condition photos before ordering.' },
  { id: '407418186033', category: 'apparel', name: 'Fanatics Premium Columbus Blue Jackets 2025 Stadium Series Jersey - Size 42', detail: "One navy, gray and red men's Columbus Blue Jackets jersey with cannon crest and 2025 NHL Stadium Series design. Fanatics Premium, size 42, new", condition: 'New', price: '$69.99', image: '407418186033.webp', maxQuantity: 1, brand: 'Fanatics', size: '42', sizeSystem: 'US', color: 'Navy/Gray/Red', gender: 'male', ageGroup: 'adult', purchaseNote: 'Each quantity buys one jersey; the image shows front and back views of the same design. No player customization, game-worn or team-issued provenance is claimed. Contact us for measurements before ordering.' },
  { id: '407384251656', category: 'apparel', name: 'Nike Vapor Jet 8.0 Duke Blue Devils Football Gloves - 2XL', detail: "One pair of men's receiver gloves in blue and white with Duke graphics. New with tags, size XXL (2XL)", condition: 'New with tags', price: '$149.99', image: '407384251656.webp', maxQuantity: 1, brand: 'Nike', size: '2XL', sizeSystem: 'US', color: 'Blue/White', gender: 'male', ageGroup: 'adult', shippingWeightOz: 16, imageVersion: 'uniform-20261124', purchaseNote: 'Each quantity buys one pair. Review the size tag and actual listing photos before purchasing. No team-issued or game-worn provenance is claimed.', gallery: [{ src: 'assets/images/listings/gallery/407384251656-2.webp', label: 'reverse and wrist details' }] },
  { id: '407381590762', category: 'apparel', name: 'Nike Vapor Jet 8.0 Penn State Football Gloves - 2XL', detail: "One pair of men's receiver gloves in white with Penn State Nittany Lions graphics. New with tags, size XXL (2XL)", condition: 'New with tags', price: '$149.99', image: '407381590762.webp', maxQuantity: 1, brand: 'Nike', size: '2XL', sizeSystem: 'US', color: 'White', gender: 'male', ageGroup: 'adult', shippingWeightOz: 16, imageVersion: 'uniform-20261124', purchaseNote: 'Each quantity buys one pair. Review the size tag and actual listing photos before purchasing. No team-issued or game-worn provenance is claimed.', gallery: [{ src: 'assets/images/listings/gallery/407381590762-2.webp', label: 'palm and team graphics' }] },
  { id: '407376262737', category: 'drinks', name: 'Bloom Pop Crisp Apple - 12 oz Single Can', detail: 'One unopened 355 mL (12 fl oz) Crisp Apple prebiotic soda can. Limited-edition, low-sugar soda, not Bloom sparkling energy', condition: 'New', price: '$6.99', image: '407376262737.webp', maxQuantity: 1, brand: 'Bloom Pop', purchaseNote: 'Each quantity buys one can, not a case. No printed best-by date or full ingredient label has been verified; contact us for those details before purchasing. Review the product photo and checkout shipping total.' },
  { id: '407376259572', category: 'drinks', name: 'Liquid Death Blood Zero - 12 oz Single Can', detail: 'One unopened 12 fl oz (355 mL) Blood Zero sparkling energy drink can in Raspberry Cream flavor. Each quantity is one can, not a multipack', condition: 'New', price: '$6.99', image: '407376259572.webp', maxQuantity: 1, brand: 'Liquid Death', purchaseNote: 'This is the sparkling energy drink, not plain sparkling water. No printed best-by date or full ingredient label has been verified; contact us for those details before purchasing. Review the product photo and checkout shipping total.' },
  { id: 'bloom-pear-scare', category: 'drinks', name: 'Bloom Pear Scare - 12 oz Single Can', detail: 'One unopened 12 fl oz (355 mL) Pear Scare sparkling energy can. In stock and ready to ship; available from Discontinued Club through this website only', condition: 'New', price: '$7.99', directPriceCents: 799, image: 'bloom-pear-scare.webp', maxQuantity: 10, brand: 'Bloom Nutrition', websiteOnly: true, purchaseNote: 'Each quantity buys one can, not a case. This is a regular in-stock order, not a preorder; it can ship with other in-stock items in your cart. Shipping and applicable tax are calculated at checkout. The manufacturer photo shows the product design, not the exact can. Contact us for the printed best-by date, ingredient label or current condition photos before purchasing.' },
  { id: '407365349094', category: 'drinks', name: 'Mountain Dew Game Fuel Citrus Cherry - 20 oz Bottle', detail: 'One full, unopened 20 fl oz Game Fuel Citrus Cherry bottle with Xbox promotional artwork. Older collectible stock, not a fresh production release', condition: 'New', price: '$14.99', image: '407365349094.webp', maxQuantity: 1, brand: 'Mountain Dew', purchaseNote: 'For collection and display, not consumption. The eBay listing describes this as 2024 stock with Halo branding; a printed date has not been verified. The release year and promotion should not be inferred from the listing date. No usable game code or in-game reward is promised. Contact us for current bottle shape, label and seal photos; freshness, carbonation and mint cosmetic condition are not guaranteed.' },
  { id: '407365323849', category: 'drinks', name: 'Coca-Cola Orange Cream - 7.5 oz Mini Can', detail: 'One full, unopened 7.5 fl oz Orange Cream mini can from the seller-described 2025 stock. Regular Coca-Cola Orange Cream, not the Zero Sugar version or a multipack', condition: 'New', price: '$9.99', image: '407365323849.webp', maxQuantity: 1, brand: 'Coca-Cola', purchaseNote: 'Older collectible stock. A printed best-by date and full label have not been verified; contact us for those details and current condition photos before purchasing. An unopened seal does not establish freshness. This listing does not establish that every Orange Cream format has been discontinued.' },
  { id: '407365004609', category: 'collectibles', name: 'Mountain Dew x Trolli Promotional Slushie Cup', detail: 'One Mountain Dew x Trolli promotional slushie cup from the Circle K/Shell listing. Pink cup design; review both listing photos', condition: 'New', price: '$7.99', image: '407365004609.webp', maxQuantity: 1, brand: 'Mountain Dew', purchaseNote: 'This is the promotional cup listing, not a bottled soda or a freshly prepared frozen drink. Cup capacity and any included candy have not been verified; contact us for those details before purchasing.', gallery: [{ src: 'assets/images/listings/gallery/407365004609-2.webp', label: 'alternate listing photo' }] },
  { id: '407363501696', category: 'apparel', name: 'Fanatics Premium Utah Hockey Club 2024-25 Inaugural Season Black Home Jersey - Size 50', detail: 'One black, blue and white Fanatics Premium NHL jersey with UTAH chest lettering. New without tags, size 50; see all three listing photos', condition: 'New without tags', price: '$64.99', image: '407363501696.webp', maxQuantity: 1, brand: 'Fanatics', size: '50', sizeSystem: 'US', color: 'Black/Blue/White', gender: 'male', ageGroup: 'adult', purchaseNote: 'The eBay title mentions Utah Mammoth; the pictured jersey has UTAH lettering. This listing describes the photographed inaugural-season design, not a promise of a Mammoth-logo crest. Review photos for the exact design and condition.', gallery: [{ src: 'assets/images/listings/gallery/407363501696-2.webp', label: 'jersey detail' }, { src: 'assets/images/listings/gallery/407363501696-3.webp', label: 'additional jersey view' }] },
  { id: '407329572793', ebayItemId: '407413063604', category: 'drinks', name: 'Alani Nu Voodoo Vanilla Energy Elixir - 8.4 oz Single Can', detail: 'One full, unopened 8.4 fl oz (248 mL) Voodoo Vanilla Energy Elixir can. Each quantity is one can, not a case or a mixed-flavor bundle', condition: 'New', price: '$12.99', image: '407329572793.webp', maxQuantity: 6, brand: 'Alani Nu', featured: true, purchaseNote: 'Available through our website cart or the linked eBay listing. Review the product photos and checkout shipping total before purchasing. No printed best-by date or full ingredient/allergen label has been verified for this listing; contact us for those details if needed. Campaign artwork is illustrative, not a guarantee of exact cosmetic condition.' },
  { id: '407347352383', category: 'drinks', name: 'Alani Nu Lime Slush - 12 oz 4-Pack', detail: 'Four full, unopened 12 fl oz (355 mL) sugar-free Lime Slush energy drink cans. Each quantity is one four-pack, not one can', condition: 'New', price: '$28.99', image: '407347352383.webp', maxQuantity: 1, brand: 'Alani Nu' },
  { id: '407332173468', category: 'drinks', name: 'Alani Nu Ruby Apple - 12 oz Single Can', detail: 'One full, unopened 12 fl oz (355 mL) Ruby Apple energy drink can. Each quantity is one can, not a case or a mixed-flavor bundle', condition: 'New', price: '$12.99', image: '407332173468.webp', maxQuantity: 3, brand: 'Alani Nu', featured: true, purchaseNote: 'Available through our website cart or the linked eBay listing. Review the product photos and checkout shipping total before purchasing. No printed best-by date or full ingredient/allergen label has been verified for this listing; contact us for those details if needed. Campaign artwork is illustrative, not a guarantee of exact cosmetic condition.' },
  { id: '407320758064', category: 'drinks', name: 'Red Bull Winter Edition Pistachio & Berries Sugarfree - 12 oz Single Can', detail: 'One full, unopened 355 mL (12 fl oz) Sugarfree energy drink can. Blue Sugarfree band on the label. Each quantity is one can, not a multipack', condition: 'New', price: '$9.99', image: '407320758064.webp', maxQuantity: 4, brand: 'Red Bull', purchaseNote: 'Available through our website cart or the linked eBay listing. Minor dents, scuffs or scratches may be present; mint cosmetic condition is not guaranteed. The photo represents the product design. No printed best-by date or full ingredient/allergen label has been verified for this 12 oz listing; contact us for those details before purchasing.' },
  { id: '407320767912', category: 'drinks', name: 'Red Bull Winter Edition Pistachio & Berries - 12 oz Single Can', detail: 'One full, unopened 355 mL (12 fl oz) regular energy drink can containing sugar, not Sugarfree. Each quantity is one can, not a multipack', condition: 'New', price: '$9.99', image: '407320767912.webp', maxQuantity: 4, brand: 'Red Bull', purchaseNote: 'Available through our website cart or the linked eBay listing. Minor dents, scuffs or scratches may be present; mint cosmetic condition is not guaranteed. The photo represents the product design. No printed best-by date or full ingredient/allergen label has been verified for this 12 oz listing; contact us for those details before purchasing.' },
  { id: '407321244836', category: 'home', name: 'Mainstays Black 24 x 36 Poster Frame', detail: 'One black plastic wall-mount poster frame for a 24 x 36 inch image, with a smooth finish and clear front. Rear-loading design; hang vertically or horizontally', condition: 'New', price: '$22.99', image: '407321244836.webp', maxQuantity: 1, brand: 'Mainstays', directCheckoutEnabled: false, purchaseNote: 'Purchase through eBay, where shipping is calculated for this oversized package and your destination. Website flat-rate shipping does not apply. Review the listing photos before purchasing.' },
  { id: '407264808538', category: 'collectibles', name: 'Pokemon Mega Evolution Pitch Black Booster Bundle', detail: 'Factory-sealed English box with 6 booster packs', condition: 'New/Factory Sealed', price: '$39.99', image: '407264808538.webp', maxQuantity: 1 },
  { id: '407086892969', category: 'collectibles', name: 'Pokemon Perfect Order Booster Bundle', detail: 'English box with 6 booster packs', price: '$38.99', image: '1c6ab9f4d119bded.webp', maxQuantity: 2 },
  { id: '407269224750', category: 'collectibles', name: 'Pokemon Mega Evolution Chaos Rising Booster Pack', detail: 'Factory-sealed English single booster pack with 10 game cards', condition: 'New/Factory Sealed', price: '$5.99', image: '407269224750.webp', maxQuantity: 4 },
  { id: '407269188492', category: 'collectibles', name: 'Pokemon Surging Sparks Booster Pack', detail: 'Factory-sealed English Scarlet & Violet single booster pack with 10 game cards', condition: 'New/Factory Sealed', price: '$6.99', image: '407269188492.webp', maxQuantity: 2 },
  { id: '407264848037', category: 'collectibles', name: 'Pokemon Mega Evolution Perfect Order Booster Pack', detail: 'Factory-sealed English single booster pack with 10 game cards', condition: 'New/Factory Sealed', price: '$5.99', image: '407264848037.webp', maxQuantity: 1 },
  { id: '407134944288', category: 'collectibles', name: 'Pokemon Destined Rivals 4-Pack Lot', detail: 'Four Scarlet & Violet booster packs, 40 cards total', price: '$32.99', image: '407134944288.webp', maxQuantity: 2 },
  { id: '407279351355', category: 'kids-shoes', name: 'adidas Yeezy Slide Pure Beige Infant Sandals - US 7K / EU 24', detail: "One pair of beige children's slides with heel straps. Pre-owned - Good; review all five condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$24.99', image: '407279351355.webp', maxQuantity: 1, brand: 'adidas', productType: 'Apparel & Accessories > Shoes > Kids Sandals', size: '24', sizeSystem: 'EU', sizeLabel: 'US 7K / EU 24 (eBay listing)', color: 'Beige', gender: 'unisex', ageGroup: 'toddler', mpn: 'FW6348', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407279351355-2.webp', label: 'condition photo 2' },
    { src: 'assets/images/listings/gallery/407279351355-3.webp', label: 'condition photo 3' },
    { src: 'assets/images/listings/gallery/407279351355-4.webp', label: 'condition photo 4' },
    { src: 'assets/images/listings/gallery/407279351355-5.webp', label: 'sole condition' }
  ] },
  { id: '407279322970', category: 'kids-shoes', name: 'adidas Yeezy Slide Dark Onyx Infant Sandals - US 7K / EU 24', detail: "One pair of black children's slides with heel straps. Pre-owned - Good; review all five condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$24.99', image: '407279322970.webp', maxQuantity: 1, brand: 'adidas', productType: 'Apparel & Accessories > Shoes > Kids Sandals', size: '24', sizeSystem: 'EU', sizeLabel: 'US 7K / EU 24 (eBay listing)', color: 'Black', gender: 'unisex', ageGroup: 'toddler', mpn: 'ID5106', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407279322970-2.webp', label: 'condition photo 2' },
    { src: 'assets/images/listings/gallery/407279322970-3.webp', label: 'condition photo 3' },
    { src: 'assets/images/listings/gallery/407279322970-4.webp', label: 'condition photo 4' },
    { src: 'assets/images/listings/gallery/407279322970-5.webp', label: 'sole condition' }
  ] },
  { id: '407277346224', category: 'kids-shoes', name: 'adidas Yeezy Boost 350 V2 Static Non-Reflective Kids Sneakers - US 10.5K / EU 28', detail: "One pair of gray and white children's knit sneakers. Pre-owned with signs of wear; review all six condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$74.99', image: '407277346224.webp', maxQuantity: 1, brand: 'adidas', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '28', sizeSystem: 'EU', sizeLabel: 'EU 28 (shoe label) / US 10.5K (eBay listing)', color: 'Gray/White', gender: 'unisex', ageGroup: 'kids', mpn: 'EF2905', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407277346224-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277346224-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277346224-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277346224-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407277346224-6.webp', label: 'size and product label' }
  ] },
  { id: '407277320481', category: 'kids-shoes', name: 'adidas Yeezy Boost 350 V2 Earth Kids Sneakers - US 10K / EU 27', detail: "One pair of brown children's knit sneakers. Pre-owned with signs of wear; review all six condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$69.99', image: '407277320481.webp', maxQuantity: 1, brand: 'adidas', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '27', sizeSystem: 'EU', sizeLabel: 'EU 27 / US 10K (shoe label)', color: 'Brown', gender: 'unisex', ageGroup: 'kids', mpn: 'FX9033', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407277320481-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277320481-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277320481-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277320481-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407277320481-6.webp', label: 'size and product label' }
  ], imageVersion: '20261008-2' },
  { id: '407277242488', category: 'kids-shoes', name: 'adidas Yeezy Boost 350 V2 True Form Kids Sneakers - US 10.5K / EU 28', detail: "One pair of gray children's knit sneakers with orange accents. Pre-owned with signs of wear; review all six condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$74.99', image: '407277242488.webp', maxQuantity: 1, brand: 'adidas', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '28', sizeSystem: 'EU', sizeLabel: 'EU 28 (shoe label) / US 10.5K (eBay listing)', color: 'Gray/Orange', gender: 'unisex', ageGroup: 'kids', mpn: 'EG7492', googleProductCategory: '187', purchaseNote: "eBay Authenticity Guarantee applies only to purchases made through the linked eBay listing. Direct purchases do not include eBay authentication.", gallery: [
    { src: 'assets/images/listings/gallery/407277242488-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277242488-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277242488-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277242488-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407277242488-6.webp', label: 'size and product label' }
  ] },
  { id: '407277210158', category: 'kids-shoes', name: 'Burberry Housecheck Strap Kids Sneakers - EU 25 / US 8', detail: "One pair of beige, black, red and white children's check sneakers with hook-and-loop straps. Pre-owned with signs of wear; review all five condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$64.99', image: '407277210158.webp', maxQuantity: 1, brand: 'Burberry', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '25', sizeSystem: 'EU', sizeLabel: 'EU 25 / US 8 (eBay listing)', color: 'Beige/Black/Red/White', gender: 'unisex', ageGroup: 'toddler', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407277210158-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277210158-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277210158-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277210158-5.webp', label: 'sole condition' }
  ] },
  { id: '407277156219', category: 'kids-shoes', name: 'Nike x Off-White Rubber Dunk Kids Sneakers - US 9C / EU 26', detail: "One pair of University Blue, silver and gum children's sneakers with orange accents. Pre-owned with signs of wear; review all six condition photos", condition: 'Pre-owned - Good', price: '$79.99', image: '407277156219.webp', maxQuantity: 1, brand: 'Nike', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '9C', sizeSystem: 'US', sizeLabel: 'US 9C / EU 26 (shoe label)', color: 'Silver/Blue/Orange/Gum', gender: 'unisex', ageGroup: 'toddler', mpn: 'CW7444-100', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407277156219-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277156219-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277156219-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277156219-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407277156219-6.webp', label: 'size and product label' }
  ] },
  { id: '407277122050', category: 'kids-shoes', name: 'Versace Kids Medusa Slip-On Sneakers - EU 26 / US 9.5', detail: "One pair of pink, white and silver unisex children's slip-on sneakers with metallic accents. Pre-owned; review all six condition photos. Original box included", condition: 'Pre-owned - Good', price: '$119.99', image: '407277122050.webp', maxQuantity: 1, brand: 'Versace', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '26', sizeSystem: 'EU', sizeLabel: 'EU 26 / US 9.5 (eBay listing)', color: 'Pink/White/Silver', gender: 'unisex', ageGroup: 'toddler', mpn: '1A06103 2PF60', googleProductCategory: '187', purchaseNote: "eBay Authenticity Guarantee applies only to purchases made through the linked eBay listing. Direct purchases do not include eBay authentication.", gallery: [
    { src: 'assets/images/listings/gallery/407277122050-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407277122050-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407277122050-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407277122050-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407277122050-6.webp', label: 'included original box' }
  ] },
  { id: '407276996786', category: 'kids-shoes', name: 'Alexander McQueen Kids Leather Sneakers - EU 26 / US 9.5', detail: "One pair of white and pink unisex children's leather sneakers, width D. Pre-owned; review all six condition photos. Original box not included", condition: 'Pre-owned - Good', price: '$99.99', image: '407276996786.webp', maxQuantity: 1, brand: 'Alexander McQueen', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '26', sizeSystem: 'EU', sizeLabel: 'EU 26 / US 9.5 (eBay listing), width D', color: 'White/Pink', gender: 'unisex', ageGroup: 'toddler', mpn: '587691 26 D', googleProductCategory: '187', gallery: [
    { src: 'assets/images/listings/gallery/407276996786-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407276996786-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407276996786-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407276996786-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407276996786-6.webp', label: 'size and product label' }
  ] },
  { id: '407274649287', category: 'kids-shoes', name: 'Balenciaga Triple S Kids Sneakers - EU 26 / US 9.5', detail: "One pair of unisex children's shoes in white, green and gray. Pre-owned with signs of wear; review all six photos. Original box not included", condition: 'Pre-owned - Good', price: '$174.99', image: '407274649287.webp', maxQuantity: 1, brand: 'Balenciaga', productType: 'Apparel & Accessories > Shoes > Kids Sneakers', size: '26', sizeSystem: 'EU', sizeLabel: 'EU 26 / US 9.5 (shoe label)', color: 'White/Green/Gray', gender: 'unisex', ageGroup: 'toddler', mpn: '654251', googleProductCategory: '187', purchaseNote: "eBay Authenticity Guarantee applies only to purchases made through the linked eBay listing. Direct purchases do not include eBay authentication.", gallery: [
    { src: 'assets/images/listings/gallery/407274649287-2.webp', label: 'front and toe condition' },
    { src: 'assets/images/listings/gallery/407274649287-3.webp', label: 'side condition' },
    { src: 'assets/images/listings/gallery/407274649287-4.webp', label: 'rear condition' },
    { src: 'assets/images/listings/gallery/407274649287-5.webp', label: 'sole condition' },
    { src: 'assets/images/listings/gallery/407274649287-6.webp', label: 'size and product label' }
  ], imageVersion: '20261008-2' },
  { id: '407301997130', category: 'drinks', name: 'Red Bull Winter Edition Pistachio & Berries - 8.4 oz Single Can', detail: 'One full, unopened 250 mL (8.4 fl oz) Pistachio & Berries Winter Edition energy drink can. Regular version containing sugar, not Sugarfree. Each quantity is one can, not a multipack', condition: 'New', price: '$9.99', image: '407301997130.webp', maxQuantity: 3, brand: 'Red Bull', purchaseNote: 'Printed best-by date: 06-02-27, confirmed by the seller. Date format is reproduced as printed. Minor dents, scuffs or scratches may be present; mint cosmetic condition is not guaranteed. Contact us for the full ingredient and allergen label before purchasing if this matters to you.' },
  { id: '407343435479', category: 'drinks', name: 'Alani Nu Winter Wonderland - 12 oz Single Can', detail: 'One full, unopened 12 fl oz (355 mL) sugar-free energy drink can with 2026 holiday packaging. Each quantity is one can, not a multipack', condition: 'New', price: '$9.99', image: '407343435479.webp', maxQuantity: 3, brand: 'Alani Nu', purchaseNote: 'Cans may have small dents, scuffs or scratches from handling and storage. Cosmetic condition varies; contact us before purchasing if you need a can in perfect display condition.' },
  { id: '407298051046', category: 'drinks', name: 'Mountain Dew Star Spangled Splash - 2024 20 oz Bottle', detail: 'One full, unopened 20 fl oz (591 mL) Red Berry soda bottle from the 2024 limited-edition release. Older collectible stock', condition: 'New', price: '$7.99', image: '407298051046.webp', maxQuantity: 1, brand: 'Mountain Dew', purchaseNote: 'Bottles may have indentations, warping or other deformation, and labels may show scuffs or scratches. The listing image shows the product design, not a guarantee of mint condition. An unopened bottle does not guarantee original freshness or carbonation. Contact us for current condition and label details before purchasing.' },
  { id: '407293775090', category: 'drinks', name: 'Mountain Dew Purple Thunder - Old-Logo 20 oz Bottle', detail: 'One unopened 20 fl oz (591 mL) berry-plum bottle with the older label design. Printed date: August 29, 2022. Collection and display only, not for consumption', condition: 'New', price: '$7.99', image: '407293775090.webp', maxQuantity: 1, brand: 'Mountain Dew', purchaseNote: 'Past its printed date of August 29, 2022. For collection and display only, not for consumption. Bottles may show denting, inward collapse, paneling or cosmetic wear from age and storage. The studio photo represents the label design; the actual bottle may have visible deformation not shown. Do not expect mint condition. Freshness, flavor and carbonation are not guaranteed. This listing is for the older packaging, not a claim that the Purple Thunder flavor has been discontinued.' },
  { id: '407293697579', category: 'drinks', name: 'Mountain Dew Citrus Cherry - 2019 20 oz Bottle', detail: 'One full, unopened 20 fl oz (591 mL) bottle with the older PepCoin label. Each quantity is one bottle, not a multipack. Printed date: February 24, 2020. Collection and display only', condition: 'New', price: '$19.99', image: '407293697579.webp', maxQuantity: 3, brand: 'Mountain Dew', purchaseNote: 'Older collectible stock with a printed date of February 24, 2020. For collection and display only, not consumption. Bottles may be dented, collapsed inward or otherwise deformed with age. Shape and cosmetic condition vary and may not match the perfectly shaped studio photo. Do not expect mint condition. Freshness, flavor and carbonation are not guaranteed.' },
  { id: '407293550787', category: 'drinks', name: "Alani Nu Witch's Brew - 12 oz 4-Pack", detail: "Four full, unopened 12 fl oz (355 mL) Witch's Brew energy drink cans. One quantity is one four-pack; these are the full-size cans, not the Mini cans", condition: 'New', price: '$24.99', image: '407293550787.webp', maxQuantity: 1, brand: 'Alani Nu' },
  { id: '407293531323', category: 'drinks', name: "Alani Nu Witch's Brew Mini - 8.4 oz 4-Pack", detail: "Four full, unopened 8.4 fl oz (248 mL) Witch's Brew Mini energy drink cans. One quantity is one four-pack; these are smaller than the separate 12 oz cans", condition: 'New', price: '$19.99', image: '407293531323.webp', maxQuantity: 2, brand: 'Alani Nu' },
  { id: '407290859464', category: 'drinks', name: 'Pepsi Blue Berry Cola - 2021 Bottle', detail: 'One full, unopened 16.9 fl oz (500 mL) bottle from the 2021 U.S. release. Older collectible stock, not a new production run', condition: 'New', price: '$12.99', image: '407290859464.webp', maxQuantity: 1, brand: 'Pepsi', purchaseNote: 'Sold as an older collectible bottle from 2021. An unopened seal is not a guarantee of freshness or suitability for drinking. No expiration date has been verified; contact us for label details before purchasing.' },
  { id: '407207373104', category: 'drinks', name: 'Red Bull Red Edition Sugar Free Watermelon (4-Pack)', detail: 'Four discontinued 12 fl oz watermelon energy drink cans', price: '$59.99', image: '407207373104.webp', featured: true },
  { id: '407205596661', category: 'drinks', name: "Monster Reserve Peaches N' Creme (2-Pack)", detail: 'Two discontinued 16 fl oz energy drink cans', price: '$15.99', image: '407205596661.webp' },
  { id: '407205565491', category: 'drinks', name: 'Monster Reserve Watermelon (2-Pack)', detail: 'Two discontinued 16 fl oz energy drink cans', price: '$19.99', image: '407205565491.webp' },
  { id: '407205333909', category: 'drinks', name: 'Monster Energy Ultra Red (2-Pack)', detail: 'Two discontinued U.S. zero-sugar 16 fl oz energy drink cans', price: '$13.99', image: '407205333909.webp' },
  { id: '407202995940', category: 'home', name: 'Penn-Plax SWF1 Filtration Unit (2-Pack)', detail: 'Two crystal-clear filtration units for 1-gallon tanks', price: '$14.99', image: '407202995940.webp' },
  { id: '407039382525', category: 'drinks', name: 'Liquid Death x Pop-Tarts Carnage', detail: 'Strawberry toaster-pastry-flavored iced tea, limited 6-pack of 12 fl oz cans. Contains caffeine; this is not sparkling water', price: '$13.99', image: '475e0f8d3f1d0a4e.webp', featured: true, maxQuantity: 2, purchaseNote: 'Each quantity buys one six-pack, not one can. The product image identifies iced tea and 43 mg caffeine per can. Contact us for the actual printed date, ingredient label or current condition photos before purchasing.' },
  { id: '406730413999', category: 'drinks', name: 'Mountain Dew Maui Burst', detail: 'Pineapple, full unopened 16 oz can, 2020 collectible stock', price: '$12.99', image: 'e2f98160460fb5d0.webp', featured: true, maxQuantity: 5, websiteOnly: true, purchaseNote: 'Older collectible stock for collection and display, not consumption. Contact us for current can condition and the printed date. Freshness and carbonation are not guaranteed.' },
  { id: '406705689212', category: 'drinks', name: 'Pepsi Soda Shop Cream Soda', detail: '50th Anniversary, full unopened 20 oz bottle, 2021', price: '$9.99', image: '2921ba8f2b1f6017.webp', featured: true },
  { id: '406738017949', category: 'drinks', name: 'Mountain Dew Baja Gold', detail: 'Pineapple soda, full unopened 20 oz bottle. Older collectible stock for collection and display, not consumption; printed date unverified', price: '$10.99', image: '19902e5673ce650f.webp', websiteOnly: true, maxQuantity: 1, purchaseNote: 'Available through this website only. This older bottle is offered as a collectible, not a fresh beverage. Contact us for current seal, label, bottle-shape and printed-date photos before buying. Freshness and carbonation are not guaranteed.' },
  { id: '406730391892', category: 'drinks', name: 'Mountain Dew Baja Point Break Punch', detail: 'Tropical punch, full 20 oz bottle, 2024', price: '$11.99', image: '9b5398669bcaea4d.webp' },
  { id: '406738058280', category: 'drinks', name: 'Pepsi x Peeps Marshmallow Cola', detail: 'Limited edition, full 20 oz bottle, 2023', price: '$8.99', image: 'a259117f32742e2a.webp' },
  { id: '406735072767', category: 'drinks', name: 'Mountain Dew Voo Dew 2', detail: 'Mystery flavor, four 16.9 oz bottles, 2020', price: '$29.99', image: '9540cd389082cad6.webp' },
  { id: '407085080884', category: 'drinks', name: 'Mountain Dew Baja Deep Dive', detail: 'Rare full unopened 16 oz can, 2023', price: '$34.99', image: 'b4b4e35b7cc955df.webp', featured: true },
  { id: '406738070393', category: 'drinks', name: 'Mountain Dew Baja Caribbean Splash', detail: 'Guava, full 12 oz can, 2023', price: '$4.99', image: 'abe1ed1451f5e5a2.webp' },
  { id: '406717975092', category: 'drinks', name: 'Sprite Lymonade Legacy', detail: 'Celebrating 50 Years of Hip-Hop, full 12 oz can', price: '$8.99', image: '0ac898f36113b476.webp', maxQuantity: 10 },
  { id: '406701613482', category: 'drinks', name: 'Mountain Dew Citrus Cherry', detail: 'USA no-promo design, full unopened 12 oz can, 2019', price: '$49.99', image: 'd2c033419f0b6d8f.webp' },
  { id: '406706330853', category: 'drinks', name: 'Mountain Dew Voo Dew 4 Zero Sugar', detail: 'Full unopened 20 oz bottle, 2022', price: '$9.99', image: '66f1771dc1fa4c18.webp' },
  { id: '406927100578', category: 'drinks', name: 'Mountain Dew Diet Code Red & Diet Caffeine Free', detail: 'Full unopened 12 oz can', price: '$34.99', image: '876985b6f0569440.webp' },
  { id: '406711373393', category: 'drinks', name: 'Mountain Dew Baja Passionfruit Punch', detail: '12-pack of 12 oz cans, 2023', price: '$49.99', image: 'b5dc2b4baaeea74a.webp' },
  { id: '406728820274', category: 'drinks', name: 'Coca-Cola Vanilla Sugar Free', detail: 'China release, full 500 ml bottle, 2025', price: '$10.99', image: '3193597bb70e8693.webp' },
  { id: '406795510403', category: 'drinks', name: 'Starry Zero Sugar Cranberry Blizz', detail: 'Lemon lime, full unopened 12 oz can, 2025', price: '$4.99', image: 'a97889647408e17c.webp', maxQuantity: 2 },
  { id: '406741032490', category: 'drinks', name: "Mountain Dew Flamin' Hot", detail: 'Heat citrus, full 12 oz can, 2022', price: '$8.99', image: 'bcbccb822f6881c7.webp', maxQuantity: 4 },
  { id: '406795016704', category: 'drinks', name: 'Mountain Dew LiveWire', detail: 'Orange old-design can, full unopened 12 oz, 2020', price: '$14.99', image: '0f0f8b1e47eac82d.webp' },

  { id: '406834655819', category: 'apparel', name: 'Etnies x Rockstar Energy Fader Vulc', detail: 'Men\'s black shoes, size 11 with original box, 2012', price: '$99.99', image: '8167a13655984166.webp', featured: true },
  { id: '407063808795', category: 'apparel', name: 'adidas Boston Bruins Taylor Hall #71 Centennial Alternate Jersey - Size 54', detail: 'Cream, brown and gold 2023-24 Centennial alternate design with the 1924 spoked-B crest and 100th-anniversary patch. New with tags, size 54; not the 2023 Winter Classic design', price: '$69.99', image: 'mockups/407063808795.webp', brand: 'adidas', size: '54', color: 'Cream/Brown/Gold' },
  { id: '406876226806', category: 'apparel', name: 'Powell Peralta Mini-Logo Skateboard', detail: 'Vintage teal 7.875-inch deck with warranty card, 2002', price: '$179.99', image: '3447acd32941fd18.webp', featured: true },
  { id: '407120051396', category: 'apparel', name: 'Jordan Michigan Wolverines #1 Maize Alternate Football Jersey - Size S', detail: "Men's maize alternate football jersey with navy blue V-neck trim, number 1 and Jumpman chest logo. Size S; no player name or game-worn provenance claimed", price: '$49.99', image: '3dd9f435b93f0c64.webp', brand: 'Jordan', size: 'S', color: 'Maize/Navy' },
  { id: '407063539708', category: 'apparel', name: 'Fanatics Breakaway Buffalo Sabres Jack Eichel #15 Navy Home Jersey - Size L', detail: "Older navy blue home design with crossed-sabres crest, gold stripes and silver trim, not the newer royal-blue home design. New with tags, men's size L", price: '$49.99', image: 'mockups/407063539708.webp', brand: 'Fanatics', size: 'L', color: 'Navy/Gold/Silver' },
  { id: '407151646374', category: 'apparel', name: 'Nike Pittsburgh Pirates Josh Bell #55 Black Alternate Jersey - Size S', detail: "Black button-front alternate baseball jersey with gold P chest logo and Josh Bell number 55. New with tags, men's size S; not the City Connect design", price: '$54.99', image: '4274a8f620dcdfbc.webp', brand: 'Nike', size: 'S', color: 'Black/Gold' },
  { id: '407176877843', category: 'apparel', name: 'adidas Anaheim Ducks Jamie Drysdale #34 Black Home Jersey - Size 52', detail: "Black home hockey jersey with webbed-D crest and orange and gold accents. Jamie Drysdale number 34, men's size 52; not the orange alternate or duck-mask crest design", price: '$79.99', image: '45cd4bede45565c5.webp', brand: 'adidas', size: '52', color: 'Black/Orange/Gold' },
  { id: '407064096234', category: 'apparel', name: "adidas St. Louis Blues Ryan O'Reilly #90 Blue Home Captain Jersey - Size 46", detail: 'Royal-blue home design with navy shoulders, white and gold stripes, musical-note crest and captain C patch. New with tags, size 46; not a Reverse Retro jersey', price: '$69.99', image: 'mockups/407064096234.webp', brand: 'adidas', size: '46', color: 'Blue/Navy/Gold' },
  { id: '407086613910', category: 'apparel', name: 'adidas Los Angeles Kings Anze Kopitar #11 Black Home Captain Jersey - Size 46', detail: 'Black home design with LA shield crest, white and silver trim and captain C patch. Anze Kopitar number 11. New with tags, size 46; not a Reverse Retro jersey', price: '$149.99', image: 'mockups/407086613910.webp', brand: 'adidas', size: '46', color: 'Black/White/Silver' },

  { id: '406763784733', category: 'care', name: 'Caress Shea Butter & Brown Sugar Body Wash', detail: 'Exfoliating and hydrating, 20 fl oz', price: '$9.99', image: '933162e9baba7be6.webp', maxQuantity: 2 },
  { id: '406763456229', category: 'care', name: 'Softsoap Holiday Body Wash', detail: 'Peppermint candy and sugar cookie, 20 fl oz', price: '$29.99', image: '5b78e750ba88fb29.webp' },
  { id: '406763511763', category: 'care', name: 'Suave Coconut Oil Damage Repair Shampoo', detail: 'Suave Professionals, 12.6 fl oz', price: '$9.99', image: '773e3d2aa2065cf1.webp', maxQuantity: 3 },
  { id: '406761145645', category: 'care', name: 'Dial Cocoa Butter Body Wash', detail: 'Exfoliate & Restore with orange extract, 16 fl oz', price: '$7.99', image: '861b2cb7c330d553.webp' },
  { id: '407298156099', category: 'home', name: 'Nice Cream Cone Squishy Fidget Toy - Mint Green & Yellow', detail: 'One mint green and yellow ice cream cone-shaped squishy toy in its original box. New with box; see all six packaging photos', condition: 'New with box', price: '$11.96', image: '407298156099.webp', maxQuantity: 1, brand: 'Unbranded', productType: 'Toys & Games > Toys > Fidget Toys', purchaseNote: 'Toy, not food. Packaging is marked 8+ and warns of a choking hazard from small parts; not for children under 8 years.', gallery: [
    { src: 'assets/images/listings/gallery/407298156099-2.webp', label: 'back of box' },
    { src: 'assets/images/listings/gallery/407298156099-3.webp', label: 'side of box' },
    { src: 'assets/images/listings/gallery/407298156099-4.webp', label: 'alternate packaging view' },
    { src: 'assets/images/listings/gallery/407298156099-5.webp', label: 'top of box' },
    { src: 'assets/images/listings/gallery/407298156099-6.webp', label: 'packaging label and warnings' }
  ] },
  { id: '406760868081', category: 'collectibles', name: 'Funko Pop! Wayne Gretzky #45', detail: 'Los Angeles Kings NHL vinyl figure', price: '$12.99', image: '8da5a3eda84b0bca.webp' }
];

// Conservative packaged weights keep direct shipping from being undercharged.
const DC_SHIPPING_WEIGHTS_OZ = {
  '407440498334': 16,
  '407440482311': 16,
  '407440361988': 32,
  '407423733473': 32,
  '407423724002': 48,
  '407422851171': 48,
  '407418246019': 32,
  '407418186033': 32,
  '407384251656': 16,
  '407381590762': 16,
  '407376262737': 32,
  '407376259572': 32,
  'bloom-pear-scare': 32,
  '407365349094': 32,
  '407365323849': 16,
  '407365004609': 16,
  '407363501696': 32,
  '407365194694': 1,
  '407329572793': 16,
  '407347352383': 80,
  '407332173468': 32,
  '407320758064': 32,
  '407320767912': 32,
  '407321244836': 64,
  '407301997130': 16,
  '407343435479': 32,
  '407298156099': 8,
  '407298051046': 32,
  '407373107823': 16,
  '407293775090': 32,
  '407293697579': 32,
  '407293550787': 80,
  '407293531323': 64,
  '407290859464': 32,
  '407279351355': 12,
  '407279322970': 12,
  '407277346224': 64,
  '407277320481': 64,
  '407277242488': 64,
  '407277210158': 64,
  '407277156219': 64,
  '407277122050': 64,
  '407276996786': 64,
  '407274649287': 64,
  '407269224750': 8,
  '407269188492': 8,
  '407264848037': 8,
  '407264808538': 24,
  '407207373104': 64,
  '407205665076': 20,
  '407205596661': 48,
  '407205565491': 48,
  '407205333909': 48,
  '407203191955': 64,
  '407203121847': 64,
  '407202995940': 8,
  '407039382525': 96,
  '406730413999': 20,
  '406705689212': 32,
  '406738017949': 32,
  '406730391892': 32,
  '406738141008': 16,
  '406738058280': 32,
  '406735072767': 96,
  '407085080884': 20,
  '406738070393': 16,
  '406717975092': 16,
  '406701613482': 16,
  '406706330853': 32,
  '406927100578': 32,
  '406711373393': 192,
  '406728820274': 32,
  '406795510403': 16,
  '406741032490': 16,
  '406795016704': 16,
  '407064120905': 32,
  '406834655819': 64,
  '407063808795': 32,
  '406876226806': 112,
  '407120051396': 32,
  '407063539708': 32,
  '407151646374': 32,
  '407176877843': 32,
  '407064096234': 32,
  '407086613910': 32,
  '406760868081': 24,
  '407086892969': 24,
  '407134944288': 16,
  '406763784733': 32,
  '406763456229': 32,
  '406763511763': 32,
  '406761145645': 32
};

const DC_TAX_CODES = {
  general: 'txcd_99999999',
  softDrink: 'txcd_41040002',
  sportsJersey: 'txcd_30070022',
  clothing: 'txcd_30011000',
  childrensClothing: 'txcd_30011200',
  grooming: 'txcd_32050006',
  shampoo: 'txcd_32050036'
};

DC_CATALOG.forEach((item) => {
  item.imageVersion = item.category === 'drinks' ? 'uniform-drinks-20261120' : 'uniform-listings-20261120';
  item.shippingWeightOz = DC_SHIPPING_WEIGHTS_OZ[item.id];
  if (item.category === 'drinks' && item.id !== '407039382525') item.taxCode = DC_TAX_CODES.softDrink;
  else if (item.category === 'apparel' && item.name.includes('Jersey')) item.taxCode = DC_TAX_CODES.sportsJersey;
  else if (item.id === '406834655819') item.taxCode = DC_TAX_CODES.clothing;
  else if (item.id === '407440482311') item.taxCode = DC_TAX_CODES.general;
  else if (item.category === 'kids-shoes' || (item.category === 'apparel' && ['toddler', 'kids', 'infant', 'newborn'].includes(item.ageGroup))) item.taxCode = DC_TAX_CODES.childrensClothing;
  else if (item.category === 'care' && item.name.includes('Shampoo')) item.taxCode = DC_TAX_CODES.shampoo;
  else if (item.category === 'care') item.taxCode = DC_TAX_CODES.grooming;
  else item.taxCode = DC_TAX_CODES.general;
});

const DC_CATEGORIES = {
  all: { label: 'All items', count: 85 },
  drinks: { label: 'Rare drinks', count: 41 },
  apparel: { label: 'Sports & apparel', count: 19 },
  'kids-shoes': { label: "Designer kids' shoes", count: 10 },
  collectibles: { label: 'Collectibles & cards', count: 8 },
  care: { label: 'Personal care', count: 4 },
  home: { label: 'Home & hobby', count: 3 }
};

const DC_STORE_CONFIG = {
  currency: 'usd',
  directCheckoutEnabled: true,
  directCheckoutDateLabel: 'live now',
  directDiscountPercent: 3.5,
  standardShippingCents: 749,
  shippingTiers: [
    { maxWeightOz: 16, amountCents: 749 },
    { maxWeightOz: 48, amountCents: 1199 },
    { maxWeightOz: 96, amountCents: 1699 },
    { maxWeightOz: 160, amountCents: 2299 },
    { maxWeightOz: 240, amountCents: 2999 },
    { maxWeightOz: 400, amountCents: 3999 },
    { maxWeightOz: 640, amountCents: 5499 },
    { maxWeightOz: 1120, amountCents: 7999 }
  ],
  freeShippingThresholdCents: 20000,
  maxCartLines: 20,
  defaultMaxQuantity: 1
};

if (typeof window !== 'undefined') {
  window.DC_CATALOG = DC_CATALOG;
  window.DC_CATEGORIES = DC_CATEGORIES;
  window.DC_STORE_CONFIG = DC_STORE_CONFIG;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    catalog: DC_CATALOG,
    categories: DC_CATEGORIES,
    storeConfig: DC_STORE_CONFIG
  };
}
