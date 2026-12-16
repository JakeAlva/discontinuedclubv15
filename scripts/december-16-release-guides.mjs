const publication = { checkedDate: '2026-12-16', publishDate: '2026-12-16', readTime: 4 };
const flrtReport = 'https://sporked.com/article/two-new-flrt-energy-drinks-hit-shelves-next-month-%E2%80%95-weve-got-the-scoop/';
const flrtDeck = 'https://investors.monsterbevcorp.com/static-files/c1ad8e66-c44d-4690-8b40-f6ec1ba9f305';
const blueReport = 'https://www.stack3d.com/2026/10/blue-snowcone-flrt-energy-drink/';
const citrusReport = 'https://www.stack3d.com/2026/12/citrus-kiss-flrt-energy-drink/';
const redBullReport = 'https://sporked.com/article/these-2-red-bull-flavors-are-retuning-permanently/';
const redBullFlavors = 'https://www.redbull.com/us-en/energydrink/questions/what-are-the-different-flavors-of-red-bull';
const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export const flrt2027Guide = {
  ...publication,
  slug: 'flrt-blue-snowcone-citrus-kiss-release-date-2027',
  brand: 'FLRT', product: 'Blue Snowcone and Citrus Kiss', theme: 'pink',
  statusKey: 'launch', statusLabel: '2027 release watch', lane: 'New energy drinks',
  title: 'FLRT Blue Snowcone and Citrus Kiss: what is coming in 2027?',
  seoTitle: 'FLRT Blue Snowcone & Citrus Kiss: 2027 Release Dates',
  description: 'Two new FLRT flavors are on the 2027 calendar. See the reported release dates, permanent versus limited plans, and what is still unconfirmed.',
  deck: 'One looks like an everyday addition; the other is a seasonal release. Here is the useful distinction before the new cans start appearing in search results.',
  answerHeading: 'Two named products, but not two equally firm dates',
  answer: 'Blue Snowcone and Citrus Kiss appear in Monster Beverage\'s 2027 innovation material. More precise timing comes from release coverage, not a confirmed local shelf check. Neither is available to order from Discontinued Club.',
  sidebar: 'U.S. release watch checked December 16, 2026. This is news coverage, not a preorder or a taste test.',
  evidenceGrade: 'Manufacturer product preview; reported timing',
  evidenceNote: 'The product names and the date reports are attributed separately below. Store-level availability is unverified.',
  image: 'assets/images/journal/flrt-citrus-kiss.jpg', imageWidth: 840, imageHeight: 560,
  imageAlt: 'Pink FLRT Citrus Kiss can in Valentine-themed promotional artwork',
  caption: 'Citrus Kiss promotional artwork, credited to FLRT via Stack3d. It shows the announced design, not inventory in our store.',
  cardCopy: 'Blue Snowcone versus Citrus Kiss: launch timing, limited-edition plans and the details worth checking before buying.',
  relatedSlugs: ['monster-2027-flavors-ultra-aloha-pog-release-guide', 'red-bull-cherry-citrus-edition-return-2027'],
  sections: [
    { id: 'release-dates', heading: 'When do the new FLRT flavors come out?', paragraphs: [
      `${link(flrtDeck, 'Monster Beverage\'s December investor presentation')} lists Blue Snowcone among its U.S. 2027 innovations and Citrus Kiss among its limited-time offerings. Both are shown as 12 oz products. That is stronger evidence for the products themselves than an unattributed social-media mockup.`,
      `${link(flrtReport, 'Sporked\'s December 13 report')} expects <strong>Blue Snowcone on January 4, 2027</strong> as a permanent addition, with <strong>Citrus Kiss in January</strong> for a limited Valentine\'s season run. The article does not give Citrus Kiss an exact day. These are reported plans, not a delivery appointment for your nearest store.`,
      `${link(blueReport, 'Stack3d\'s Blue Snowcone preview')} also points to early January. Its ${link(citrusReport, 'Citrus Kiss coverage')} emphasizes the Valentine\'s period. We would use January as the time to start checking and avoid treating February 14 as a confirmed launch day. A seasonal theme and an on-sale date are different things.`
    ]},
    { id: 'blue-snowcone', heading: 'Blue Snowcone: a new option, not a comeback claim',
      image: { src: 'assets/images/journal/flrt-blue-snowcone.jpg', alt: 'FLRT Blue Snowcone can beside a blue snow cone in brand promotional artwork', width: 840, height: 560, caption: 'Blue Snowcone promotional artwork. Image: FLRT via Stack3d.' },
      paragraphs: [
        'The artwork makes the frozen-treat inspiration clear, but a name cannot tell you the exact sweetness, carbonation or finish. We have not tasted this can, and we are not assigning it a flavor score from a photograph.',
        'For shoppers, the useful question is whether you want a new drink to try or a particular package to collect. For the first goal, waiting for ordinary retail distribution may be more sensible than buying the first expensive listing you see. For the second, an actual photo of the can matters more than a polished promotional render.',
        'We would not call this a replacement for an Alani flavor, a revived discontinued drink or an identical version of another blue-labeled energy drink. Those claims would need evidence beyond a similar name. A future side-by-side tasting could answer a preference question; it could not, by itself, prove two brands use the same recipe.'
      ]},
    { id: 'citrus-kiss', heading: 'Citrus Kiss: what the limited label does and does not mean', paragraphs: [
      'The can artwork has a gift-note area and a Valentine theme. That makes it a distinct seasonal package, but it does not establish the final sale price, a production quantity or the date the last can will leave a shelf.',
      'We have not verified a final ingredient label or a detailed manufacturer flavor description for Citrus Kiss. Do not infer a specific fruit blend from the word citrus alone. Lemon, orange and grapefruit are not interchangeable tasting notes, and guessing would be particularly unhelpful for someone choosing between drinks.',
      'A limited release also does not guarantee future resale value. Our approach is to buy a can because you want the drink or the design, not because a seasonal label supposedly guarantees scarcity. A store running out briefly is a separate event from a manufacturer ending production.'
    ]},
    { id: 'shopping-checklist', heading: 'How to check an early listing without buying the wrong thing', paragraphs: [
      'Match the full flavor name, package size, number of cans and shipping date. A listing for an empty display can, a preorder and a drink ready to ship can look similar in search results. The seller\'s description should make the difference explicit.',
      'Use the actual label for ingredients and caffeine information. We are deliberately not transferring nutrition figures from another FLRT flavor to an unseen production label. Check that the photographed package is the one offered, especially when a seller uses a lineup image with several drinks.',
      'For more upcoming releases, our <a href="journal/monster-2027-flavors-ultra-aloha-pog-release-guide.html">Monster 2027 guide</a> separates announced launch windows from older stock. To see what Discontinued Club can actually ship, use the <a href="rare-drinks.html">current drink listings</a>. This article does not reserve either new FLRT flavor.'
    ]}
  ],
  statusParagraphs: ['Release watch covers announced products and attributed timing reports. It is not confirmation of local retail stock or our future inventory.'],
  buyerHeading: 'No presale attached',
  buyerParagraphs: ['We are not taking payment or reservations for these two products. Any future Discontinued Club listing would state its own price, contents and availability.'],
  faq: [
    { question: 'Has Discontinued Club reviewed the taste?', answer: 'No. This article explains the release information and buying distinctions; it is not a firsthand tasting.' },
    { question: 'Is a seasonal design proof of lasting rarity?', answer: 'No. Packaging does not establish production volume, long-term availability or future resale value.' },
    { question: 'Can I order either new FLRT flavor here?', answer: 'No. Neither product is currently offered by Discontinued Club.' }
  ],
  disclosure: 'Independent release coverage. Discontinued Club is not affiliated with FLRT or Monster Beverage. Dates can change; no firsthand taste test or future inventory is claimed.',
  sources: [
    { label: 'Monster Beverage: December 2026 investor presentation', url: flrtDeck, note: 'U.S. Innovation 2027 product preview; Blue Snowcone and Citrus Kiss' },
    { label: 'Sporked: two upcoming FLRT flavors', url: flrtReport, note: 'December 13, 2026; reported release timing and permanent versus limited plans' },
    { label: 'Stack3d: Blue Snowcone preview', url: blueReport, note: 'October 2026 coverage and product artwork' },
    { label: 'Stack3d: Citrus Kiss preview', url: citrusReport, note: 'December 2026 coverage and product artwork' }
  ]
};

export const redBull2027ReturnGuide = {
  ...publication,
  slug: 'red-bull-cherry-citrus-edition-return-2027',
  brand: 'Red Bull', product: 'Cherry and Citrus Editions', theme: 'red',
  statusKey: 'rumor', statusLabel: 'Reported 2027 return', lane: 'Returning drink watch',
  title: 'Are Red Bull Cherry Sakura and Sudachi Lime coming back in 2027?',
  seoTitle: 'Red Bull Cherry & Citrus Editions: Reported 2027 Return',
  description: 'Cherry Sakura and Sudachi Lime are reportedly returning under new names. Here is the date report, the official U.S. status and what buyers should verify.',
  deck: 'Two familiar seasonal names are appearing in comeback coverage. The important questions are the country, the edition and whether the date is official.',
  answerHeading: 'A reported return, not a verified U.S. launch announcement',
  answer: 'Recent coverage links Cherry Sakura and Sudachi Lime to new Cherry and Citrus Editions. We have not verified an official U.S. launch announcement with a final date. Treat this as a release watch, not confirmation that the new cans are on shelves.',
  sidebar: 'U.S.-focused status checked December 16, 2026. Older seasonal artwork is shown for identification, not as a preview of verified 2027 packaging.',
  evidenceGrade: 'Attributed report; official date unverified',
  evidenceNote: 'A manufacturer flavor directory and a news report answer different questions. Neither proves current stock at an individual retailer.',
  image: 'assets/images/red-bull-history/cherry-sakura.jpg', imageWidth: 2048, imageHeight: 1152,
  imageAlt: 'Red Bull Spring Edition Cherry Sakura and Sugarfree seasonal promotional cans',
  caption: 'Earlier Cherry Sakura Spring Edition artwork from Red Bull. This is reference artwork, not verified packaging for a 2027 Cherry Edition.',
  cardCopy: 'What the comeback report says, what the U.S. flavor directory shows, and why a familiar can color is not enough.',
  relatedSlugs: ['is-red-bull-arctic-berry-back-2026-advent-calendar', 'is-red-bull-fuji-apple-ginger-discontinued', 'flrt-blue-snowcone-citrus-kiss-release-date-2027'],
  sections: [
    { id: 'return-report', heading: 'Where the January 18 date comes from', paragraphs: [
      `${link(redBullReport, 'Sporked reported on November 30')} that <strong>Cherry Sakura would return as Cherry Edition</strong> and <strong>Sudachi Lime as Citrus Edition</strong>, reportedly permanently. Its expected date is <strong>January 18, 2027</strong>, with regular and sugarfree 8.4 oz and 12 oz cans. That is an attributed report, not a date we independently confirmed with Red Bull.`,
      'For someone who missed a seasonal flavor, a possible new run is worth watching before paying a premium for an older can. It does not mean every older listing is overpriced or every new edition is already available. Package collectors and people who simply want a drink are buying for different reasons.',
      'We are not treating repeated copies of the same announcement as separate confirmations. The most useful next evidence would be a dated U.S. manufacturer release or an official product page for the named edition, followed by real retail availability. Until then, the reported date stays qualified.'
    ]},
    { id: 'official-status', heading: 'What Red Bull\'s U.S. flavor list says now', paragraphs: [
      `The ${link(redBullFlavors, 'official U.S. flavor FAQ')} checked on December 16 still lists <strong>Summer Edition Sudachi Lime</strong> and <strong>Yellow Edition Tropical</strong>. It does not list the reported Cherry and Citrus names in that directory. A directory may lag a future announcement, so its omission is not proof that the report is false.`,
      'The distinction is between an existing product description and a future distribution promise. A current flavor page can identify a drink without guaranteeing your local store has it. A future-release report can describe a plan without establishing that final packages have shipped.',
      'Country also matters. A product page from another market cannot, by itself, establish a U.S. release date, recipe or package size. When comparing screenshots, keep the country-specific URL and publication date with the claim. Otherwise, an overseas can can accidentally become a misleading domestic comeback story.'
    ]},
    { id: 'edition-names', heading: 'Do not confuse Citrus Edition with Yellow Edition',
      image: { src: 'assets/images/red-bull-history/sudachi-lime.jpg', alt: 'Earlier Red Bull Summer Edition Sudachi Lime and Sugarfree promotional artwork', width: 2048, height: 1152, caption: 'Earlier Summer Edition artwork from Red Bull, shown to identify Sudachi Lime. It is not verified 2027 Citrus Edition artwork.' },
      paragraphs: [
        'The safest identifier is the flavor printed on the package, not the background color in a photo. A yellow-toned seasonal design does not establish that another yellow-labeled product is being replaced. We have not verified an announcement that Yellow Edition Tropical is discontinued because of this reported return.',
        'Likewise, a listing titled cherry may omit the edition, country or sugarfree status. Ask for the exact label when those details matter. A seller using an older promotional picture should not leave a buyer guessing whether the order is for a previous seasonal can or a newly branded release.',
        'We have not compared production labels or tasted a 2027 edition. Even if a flavor name returns, that alone does not establish an unchanged formula. For a collection, the original seasonal artwork and a later permanent-edition label would be separate package records; for drinking, the actual ingredients and printed date deserve attention.'
      ]},
    { id: 'buying-now', heading: 'Should you buy an older can or wait?', paragraphs: [
      'If you only want to try the flavor, waiting for clearer launch information may save an unnecessary premium. If you want a specific seasonal design, focus on real photos, condition and the edition year. There is no need to turn a personal collecting preference into a prediction that a can will rise in value.',
      'Check whether an offer is a filled can, an empty display item, a multipack or a preorder. Compare total delivered cost, and do not mistake this article\'s historical artwork for a product bundle. No new-edition stock or reservation is being offered here.',
      'For a return with official U.S. documentation, see our <a href="journal/is-red-bull-arctic-berry-back-2026-advent-calendar.html">Arctic Berry Advent Calendar explainer</a>. For products currently listed in our shop, use the <a href="rare-drinks.html?q=Red%20Bull">Red Bull collection</a>. Those are separate resources: release reporting explains the brand\'s plans; individual listings describe what we can sell.'
    ]}
  ],
  statusParagraphs: ['Reported return means a named source describes a future release, while our official U.S. date verification remains incomplete. It should not be read as a confirmed permanent launch.'],
  buyerHeading: 'Older editions are not preorders',
  buyerParagraphs: ['Check each listing independently. We have not opened a preorder for the reported Cherry or Citrus Editions, and this article promises no future stock.'],
  faq: [
    { question: 'Is the reported launch date officially verified here?', answer: 'No. The timing section identifies the publication behind the date and explains what remains unverified.' },
    { question: 'Does this prove Yellow Edition is discontinued?', answer: 'No. A reported new edition and a discontinuation announcement are different claims.' },
    { question: 'Are the pictures the new 2027 cans?', answer: 'No. They are earlier seasonal promotional images, labeled as reference artwork.' }
  ],
  disclosure: 'Independent reporting, not affiliated with Red Bull. The possible return is attributed to published coverage. No firsthand tasting, final U.S. date or future store inventory is claimed.',
  sources: [
    { label: 'Sporked: reported return of two Red Bull flavors', url: redBullReport, note: 'November 30, 2026; edition names, expected timing and formats' },
    { label: 'Red Bull U.S.: current flavor FAQ', url: redBullFlavors, note: 'Checked December 16, 2026; current directory, not a future launch schedule' }
  ]
};
