const publication = { checkedDate: '2026-12-14', publishDate: '2026-12-14', readTime: 5 };
const monsterPress = 'https://www.cpgmedia.com/newswire/2026/10/08/monster-energy-previews-major-2027-innovation-and-new-flavors-at-nacs-2026';
const monsterCall = 'https://www.fool.com/earnings/call-transcripts/2026/11/06/monster-beverage-mnst-q3-2026-earnings-call-transcript/';
const bajaAnnouncement = 'https://bleedingcool.com/pop-culture/mountain-dew-baja-berry-sol-flavor-arrives-this-january/';
const bajaTrade = 'https://www.cspdailynews.com/beverages/coca-cola-keurig-dr-pepper-pepsico-debut-beverage-innovations';
const bajaEarly = 'https://www.delish.com/food-news/a74663252/mountain-dew-baja-berry-sol-release-date/';
const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export const monster2027Guide = {
  ...publication,
  slug: 'monster-2027-flavors-ultra-aloha-pog-release-guide',
  brand: 'Monster Energy', product: 'Monster 2027 lineup', theme: 'green',
  statusKey: 'launch', statusLabel: 'Announced for 2027', lane: 'Release watch',
  title: 'Monster in 2027: Aloha POG, new flavors and returning favorites',
  seoTitle: 'Monster 2027 Flavors: Ultra Aloha POG and the Release Schedule',
  description: 'A sourced guide to Monster\'s planned 2027 releases, starting with Ultra Aloha POG, plus what returning summer flavors mean for collectors.',
  deck: 'The next lineup is more than another colored can. Here is what Monster has announced, what the launch calendar actually means, and which older favorites are getting another run.',
  answerHeading: 'A phased launch, not one giant release day',
  answer: 'Monster has announced a 2027 rollout beginning in January. These are planned releases, not a promise that every store will have every flavor at once. Discontinued Club is not taking orders for the unreleased lineup.',
  sidebar: 'Announced products and planned launch windows. Local shelf dates and our own future inventory are not confirmed.',
  evidenceGrade: 'Company announcement and management comments',
  evidenceNote: 'Manufacturer flavor descriptions are separated from our collector perspective. We have not tasted these upcoming products.',
  image: 'assets/images/journal/monster-2027-lineup.jpg', imageWidth: 1110, imageHeight: 700,
  imageAlt: 'Monster preview cans showing Ultra Aloha POG, Razz Rocket, REIGN Dirty Soda and Bang Pineapple Whip',
  caption: 'Manufacturer preview artwork from the NACS announcement. Image: Monster Energy Company via BevNET CPG Media. These are not Discontinued Club stock photos.',
  cardCopy: 'The planned launch calendar, the Pipeline Punch connection, and two summer returns collectors should know about.',
  relatedSlugs: ['java-monster-dubai-chocolate-release-2026', 'mountain-dew-baja-berry-sol-release-date-2027'],
  sections: [
    { id: 'aloha-pog', heading: 'Why Ultra Aloha POG is the one to watch', paragraphs: [
      `${link(monsterPress, 'Monster\'s October announcement')} describes Aloha POG as an Ultra interpretation of Pipeline Punch: passionfruit, orange and guava, with zero sugar. Razz Rocket takes a black-raspberry direction, while Candy Apple Red pairs an apple profile with a candy-style finish. Those are manufacturer descriptions, not our tasting notes.`,
      'For a longtime Pipeline Punch drinker, the interesting question is how the familiar fruit combination translates into a different product line. Shared flavor notes do not establish an identical recipe, mouthfeel or finish. We would approach it as a comparison between two products, not assume the new one is the old can with a different label.',
      'Our pick for a useful first comparison would be one fresh can of each, served under the same conditions. Notice which fruit comes through first, how sweet the finish seems, and whether your preference changes after a few sips. That is a proposed tasting approach, not a test we have already performed.'
    ]},
    { id: 'calendar', heading: 'The planned calendar: January through summer', paragraphs: [
      `Management outlined these windows during the ${link(monsterCall, 'November 5 earnings call')}: <strong>January</strong> for Ultra Aloha POG and REIGN Dirty Soda; <strong>February</strong> for Razz Rocket, Candy Apple Red, Rehab Classic Tea, Bang Pineapple Whip and two Killer Brew espresso varieties; <strong>March</strong> for chocolate and vanilla Monster Protein; and <strong>April</strong> for NOS Cherried Out.`,
      'The same call named Ultra Red, White &amp; Blue Razz and Juice Monster Strawberry Lemonade as summer limited-time returns, alongside a planned summer Monster Energy McLaren Zero Sugar launch. These are management plans, not guaranteed arrival dates for an individual retailer.',
      'A calendar helps narrow the search; it should not turn an empty shelf into a crisis. Before making a special trip, ask the store about the exact product name and format. A shipment reaching a distributor is different from a can being available in the cooler you are standing in. A listing that says coming soon is also different from confirmed stock.'
    ]},
    { id: 'returns', heading: 'A summer return changes the collecting question', paragraphs: [
      'If your goal is simply to try a flavor, a planned new production run is worth knowing about before paying a premium for an older can. If your goal is a particular package design, the year and artwork may matter more than the name. Those are different reasons to buy, and neither should be hidden behind vague rarity language.',
      'A return does not automatically make every previous package identical to the new one. We have not verified final 2027 production labels, printed dates or a recipe comparison for those returning drinks. Keep the exact can in view when comparing offers, rather than treating a shared flavor name as a complete description.',
      'Our own single-can Strawberry Lemonade listing sold on December 11 and is now <a href="sold/monster-juice-strawberry-lemonade-407205665076.html">out of stock</a>. Its restock request is a request for us to look, not a reservation for the manufacturer\'s next run. That distinction keeps a brand announcement from turning into an accidental store promise.'
    ]},
    { id: 'collector-checklist', heading: 'What to check before buying a new-release can', paragraphs: [
      'Start with the full name on the package. Ultra, Juice, Rehab, coffee and protein labels identify different products; a familiar claw logo does not make their ingredients interchangeable. Use the actual label for serving size, caffeine and ingredients instead of borrowing numbers from another Monster flavor.',
      'Then decide whether you want a drink to try or a package to collect. For drinking, seek current stock with a readable label. For display, ask about dents, scuffs and the exact artwork. A clean promotional render identifies a design, but cannot prove the condition of an individual can.',
      'We will keep new-release coverage separate from our older-stock listings. The <a href="discontinued-monster-energy-flavors.html">Monster flavor-status guide</a> covers earlier releases and discontinuation evidence. Products shown below this article are from our existing collection, not a preorder for the cans pictured above.'
    ]}
  ],
  statusParagraphs: ['Announced for 2027 describes a manufacturer plan. It does not mean these products are in our inventory or that every launch date is final.'],
  buyerHeading: 'A watch list, not a presale',
  buyerParagraphs: ['No orders for these unreleased products are being collected through this article. Use the individual shop listings for what we actually have available.'],
  faq: [
    { question: 'Has Discontinued Club tried the new lineup?', answer: 'No. This is announcement coverage and a collector buying guide, not a firsthand flavor review.' },
    { question: 'Does a returning flavor make an older can the same item?', answer: 'Not necessarily. Verify the release, package design, label and condition instead of relying only on the flavor name.' },
    { question: 'Can I reserve a 2027 can here?', answer: 'No. This article does not open a preorder or guarantee future inventory.' }
  ],
  disclosure: 'Independent release coverage. Discontinued Club is not affiliated with Monster Energy, REIGN, Bang or NOS. Launch plans can change; no original tasting or future collector value is claimed.',
  sources: [
    { label: 'Monster Energy Company: 2027 NACS announcement', url: monsterPress, note: 'October 8, 2026; flavor descriptions and promotional image' },
    { label: 'Monster Beverage: Q3 2026 call transcript', url: monsterCall, note: 'Management comments from November 5; published November 6, 2026; planned monthly rollout' }
  ]
};

export const bajaBerrySolGuide = {
  ...publication,
  slug: 'mountain-dew-baja-berry-sol-release-date-2027',
  brand: 'Mountain Dew', product: 'Baja Berry Sol', theme: 'pink',
  statusKey: 'launch', statusLabel: 'Upcoming release', lane: 'Release watch',
  title: 'Baja Berry Sol: the new flavor, the dates and the Caribbean Splash question',
  seoTitle: 'Mountain Dew Baja Berry Sol: Release Dates, Zero Sugar and Flavor',
  description: 'Baja Berry Sol is coming, but reports give different rollout dates. Compare the sources, regular and Zero Sugar formats, and the Caribbean Splash connection.',
  deck: 'A new pink Baja is getting attention just before the new year. The useful part is knowing what has actually been announced, not mistaking every familiar fruit note for a comeback.',
  answerHeading: 'A new Baja release, with conflicting date reports',
  answer: 'The product is announced, but the coverage is not aligned on one arrival day. Our reading is to watch the late-December-to-January rollout window and confirm local stock before traveling. That is an interpretation of the reports, not an additional launch announcement.',
  sidebar: 'Release coverage checked December 14, 2026. We do not currently list Berry Sol for sale or preorder.',
  evidenceGrade: 'Announcement coverage; date discrepancy noted',
  evidenceNote: 'The sources agree on the product but differ on rollout timing. We have not tasted it or verified local retail availability.',
  image: 'assets/images/journal/baja-berry-sol-2027.jpg', imageWidth: 1200, imageHeight: 675,
  imageAlt: 'PepsiCo promotional artwork showing pink Baja Berry Sol and Zero Sugar bottles beside Cabo Citrus and Baja Blast',
  caption: 'Baja Berry Sol and Zero Sugar promotional artwork. Image: PepsiCo, published by Bleeding Cool. This is manufacturer artwork, not stock held by Discontinued Club.',
  cardCopy: 'Berry guava joins the Baja lineup. A clear look at the conflicting launch dates, formats and why this is not a confirmed Caribbean Splash return.',
  relatedSlugs: ['mountain-dew-maui-burst-vs-baja-gold', 'monster-2027-flavors-ultra-aloha-pog-release-guide'],
  sections: [
    { id: 'dates', heading: 'Why you are seeing more than one release date', paragraphs: [
      `${link(bajaEarly, 'Delish reported December 27, 2026')} as the start of a nationwide rollout. ${link(bajaAnnouncement, 'Bleeding Cool\'s December 14 coverage')} instead gives <strong>January 4, 2027</strong> and reproduces launch information attributed to PepsiCo. Earlier ${link(bajaTrade, 'CSP coverage of the NACS announcement')} gave January without a specific day.`,
      'We cannot establish from those articles whether the difference reflects early distribution, a revised schedule or a reporting error. Rather than erase the disagreement, we are leaving the source dates visible. The practical takeaway is a launch around the year-end transition, not a guarantee that your nearest store will have it on a particular morning.',
      'When checking availability, ask for Berry Sol specifically. A broad search for Baja may return the original flavor, another variant or an old product page. A store search result is a lead; a confirmed local quantity or a staff check is more useful before making a trip.'
    ]},
    { id: 'flavor-formats', heading: 'What is announced about the flavor and packages?', paragraphs: [
      `The launch material reproduced by ${link(bajaAnnouncement, 'Bleeding Cool')} describes berry-guava flavor layered onto Baja Blast\'s tropical-lime profile. The announced retail formats include regular and Zero Sugar, with 20 oz bottles and 12-packs of 12 oz cans. This is a description of the intended flavor, not a report of how it tastes in our glass.`,
      `${link(bajaTrade, 'CSP adds an important format-specific detail')}: PepsiCo described the <strong>Zero Sugar 20 oz bottle</strong> as a first-12-weeks limited-time offering, with other pack sizes planned throughout the year. That narrower bottle window should not be turned into a claim that the entire Berry Sol flavor is disappearing after twelve weeks.`,
      'For someone trying it for the first time, a single bottle is a smaller commitment than a case. For a collector, bottle and can artwork are separate choices. Check the listing contents carefully: a photo showing several formats does not mean the seller is offering all of them together. The promotional image above is a lineup illustration, not a bundle in our shop.'
    ]},
    { id: 'caribbean-splash', heading: 'Is it Caribbean Splash coming back?', paragraphs: [
      'That is not established by the announcements we checked. Guava makes the comparison understandable, but a shared fruit does not prove a shared formula. Until the manufacturer identifies it as a return, the accurate way to describe Berry Sol is as its own announced product.',
      'Our <a href="products/mountain-dew-baja-caribbean-splash-406738070393.html">Caribbean Splash listing</a> identifies an older 2023 guava release. It is not Berry Sol, and it is not evidence that the new drink will taste identical. For collectors, keeping those names and release years separate is more useful than collapsing them into a single comeback story.',
      'We also would not use a years-old collectible can as a fair test of a freshly released recipe. Storage history and age complicate that comparison. If you are shopping for a display collection, choose the exact artwork you want and ask about condition. If you want to experience the new flavor, look for current production of the new product.'
    ]},
    { id: 'what-we-would-watch', heading: 'What matters after the launch announcement', paragraphs: [
      'The next useful evidence is ordinary retail stock: real package photos, readable labels and availability in more than one place. A dramatic resale price in the first few days does not establish lasting rarity, and it does not tell you how much you will enjoy the drink. Waiting for local distribution may be the better choice if tasting is your only goal.',
      'We have not tasted Berry Sol, so we are not rating sweetness or recommending one version over the other. A helpful future comparison would evaluate regular and Zero Sugar separately, identify the package and explain the tasting conditions. Repeating a promotional flavor description is not the same as doing that work.',
      'Discontinued Club has not opened a Berry Sol listing or preorder. Our <a href="brand-mountain-dew.html">Mountain Dew collection</a> and the products below are earlier releases. We will identify any future arrival on its own product page instead of implying that today\'s announcement is inventory ready to ship.'
    ]}
  ],
  statusParagraphs: ['Upcoming release identifies announced product plans. Availability, a store delivery date and a permanent place in the range are separate claims.'],
  buyerHeading: 'Check the exact product before ordering',
  buyerParagraphs: ['Match the flavor, regular or Zero Sugar version, package size and quantity. Older Baja listings are not substitutes for a Berry Sol order.'],
  faq: [
    { question: 'Is Berry Sol a confirmed Caribbean Splash reissue?', answer: 'No announcement we checked establishes that. Similar flavor notes alone do not prove the same recipe.' },
    { question: 'Why not publish one exact arrival day?', answer: 'The recent reports conflict. The date section identifies each source rather than hiding the discrepancy.' },
    { question: 'Can I order Berry Sol from Discontinued Club now?', answer: 'No. We have not opened sales or a preorder for this release.' }
  ],
  disclosure: 'Independent news and collector context. Discontinued Club is not affiliated with PepsiCo or Mountain Dew. No firsthand taste test, guaranteed launch day or future inventory is claimed.',
  sources: [
    { label: 'Bleeding Cool: Baja Berry Sol January launch', url: bajaAnnouncement, note: 'December 14, 2026; PepsiCo-attributed launch information and artwork' },
    { label: 'Delish: Baja Berry Sol rollout report', url: bajaEarly, note: 'December 13, 2026; earlier date, which differs from the December 14 report' },
    { label: 'CSP: NACS beverage innovations', url: bajaTrade, note: 'October 22, 2026; January plan and Zero Sugar bottle window' }
  ]
};
