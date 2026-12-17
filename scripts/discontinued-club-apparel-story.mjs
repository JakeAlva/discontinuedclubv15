const image = (file, alt, caption, width = 600) => ({
  src: `assets/images/journal/dc-apparel-${file}.jpg`, alt, caption, width, height: 600
});

export const clubApparelStory = {
  kind: 'brand-story',
  format: 'news-brief',
  checkedDate: '2026-12-16',
  slug: 'discontinued-club-t-shirts-hoodie-designs',
  brand: 'Discontinued Club',
  product: 'Discontinued Club T-Shirts and Hoodie',
  theme: 'club', statusKey: 'feature', statusLabel: 'Behind the brand', lane: 'From the club', readTime: 4,
  title: 'Discontinued Club T-Shirts & Hoodie: The Designs So Far',
  seoTitle: 'Discontinued Club T-Shirts & Hoodie: Front & Back Designs',
  description: 'See our camo Built to Last tee, guitar-mascot tee, classic-car tee and mascot hoodie, with front-and-back print views and plain-back details.',
  deck: 'Three T-shirts, one sweatshirt, and a closer look at the graphics we have made for Discontinued Club. Here is what is on the front, what is on the back, and how the pieces fit together.',
  answerHeading: 'A little more of the club, beyond the shipping box',
  answer: 'If you have seen our mascot on a sticker or a package, these designs put that familiar face in another setting. The lineup includes a black camo-badge tee, two white heavyweight tees with different front and back graphics, and a black mascot hoodie. This is a look at the clothing we have made, not a new stock drop or an open preorder.',
  sidebar: 'Three T-shirts and one hoodie. Both printed sides of the white tees are shown; the camo tee and hoodie have plain backs.',
  evidenceGrade: 'Our approved print proofs',
  evidenceNote: 'The artwork shown comes from our approved Sticker Mule proofs. Jacob confirmed the two plain backs. These are mockups, not photographs of the finished garments.',
  image: 'assets/images/journal/dc-apparel-guitar-back.jpg', imageWidth: 643, imageHeight: 600,
  imageAlt: 'Back print of the white Discontinued Club guitar-mascot T-shirt',
  caption: 'The guitar-mascot tee: small logo up front, larger illustration on the back.',
  cardCopy: 'Meet our camo tee, guitar-mascot tee, classic-car tee and mascot hoodie, with a closer look at the print on each side.',
  relatedSlugs: ['bloom-pear-scare-in-stock-website-exclusive', 'seasonal-energy-drink-gift-guide-single-cans'],
  sections: [
    {
      id: 'camo-tee', heading: 'The Built to Last camo tee', toc: 'Built to Last tee',
      overview: 'Built to Last',
      paragraphs: [
        'This is the most badge-driven design in the group: a black T-shirt with a large circular camouflage graphic centered on the front. The outer ring carries Discontinued at the top and Built to Last at the bottom, with the central DC mark and the split 20 / 25 detail inside.',
        'The black fabric leaves the badge room to stand on its own. It reads differently from a small chest logo: the graphic is the main feature rather than a detail you notice only up close. The muted camouflage also gives this shirt a different character from the black-and-white pieces below.',
        'All of the artwork stays on the front. The plain black back keeps the focus on that single, oversized badge.'
      ],
      gallery: [image('camo-front', 'Front of the black Discontinued Club Built to Last camouflage-badge T-shirt', 'Front: the full camouflage badge.')],
      plainBack: 'Plain black back. No back print.'
    },
    {
      id: 'guitar-tee', heading: 'The guitar-mascot tee', toc: 'Guitar-mascot tee',
      overview: 'Guitar mascot', overviewImage: 1,
      paragraphs: [
        'The white heavyweight guitar tee has two very different views. On the front, a small black Discontinued Club wordmark sits at the left chest. Turn it around and the design opens up: our dog mascot plays a guitar beside an amplifier, with the larger Discontinued Club lettering underneath.',
        'The front gives the shirt a quieter side, while the back carries the illustration. The little wordmark works on its own at the chest; the larger version anchors the whole guitar scene on the back.',
        'This is one way the mascot moves beyond the sticker on a package. The recognizable character stays part of the brand, but the guitar scene gives it something specific to do. The print remains black on white, so the illustration and lettering provide the detail without needing extra colors.'
      ],
      gallery: [
        image('guitar-front', 'Front of the white Discontinued Club guitar-mascot tee with a small left-chest wordmark', 'Front: the small left-chest wordmark.', 642),
        image('guitar-back', 'Back of the white Discontinued Club tee with the guitar-playing dog mascot, amplifier and large wordmark', 'Back: the guitar mascot and larger wordmark.', 643)
      ]
    },
    {
      id: 'car-tee', heading: 'The classic-car tee', toc: 'Classic-car tee',
      overview: 'Classic car', overviewImage: 1,
      paragraphs: [
        'The other white heavyweight tee uses a classic-car illustration instead of the guitar scene. Its left-chest print shows the car head-on above the Discontinued Club name. The back switches to a larger side view, with a different arrangement of the lettering below.',
        'That change in viewpoint is worth showing properly. The rear graphic is not simply the chest image enlarged: you see the length of the car, its wheels and its profile. The front is more compact, concentrating on the grille and the name beneath it.',
        'Alongside the guitar tee, it shows how the same basic black-on-white approach can lead to two distinct designs. One centers on a character in motion; the other gives the vehicle and its shape the attention. Both keep the front relatively small and save the broader composition for the back.'
      ],
      gallery: [
        image('car-front', 'Front of the white Discontinued Club classic-car T-shirt with a small head-on car graphic at the left chest', 'Front: a head-on car view at the left chest.', 642),
        image('car-back', 'Back of the white Discontinued Club classic-car T-shirt with a side-profile car illustration and wordmark', 'Back: the car in profile with Discontinued Club lettering.', 643)
      ]
    },
    {
      id: 'mascot-hoodie', heading: 'The mascot sweatshirt', toc: 'Mascot hoodie',
      overview: 'Mascot hoodie',
      paragraphs: [
        'The black hoodie takes the mascot in a softer direction. Its front print shows a seated, plush-style version of the character wearing a Discontinued shirt. A light square frames the image against the black fabric.',
        'The square gives the image a clear boundary against the black fabric and sits above the kangaroo pocket. Unlike the line-art guitar tee, this graphic is built around a shaded, photographic-style illustration. It is a different treatment of the mascot, rather than a different company logo.',
        'Like the camo tee, this piece keeps its artwork on the front and leaves the back plain black. The hood, pocket and relaxed mascot image give it a different feel from the two white tees.'
      ],
      gallery: [image('hoodie-front', 'Front of the black Discontinued Club hoodie with a seated plush-style dog mascot printed in a light square above the pocket', 'Front: the plush-style mascot graphic; the light square is part of the print.')],
      plainBack: 'Plain black back. No back print.'
    },
    {
      id: 'part-of-the-club', heading: 'The same club, in different forms', toc: 'The brand connection',
      paragraphs: [
        'Discontinued Club is usually introduced through a particular find: a drink someone remembers, a specific jersey, or another item they have been trying to track down. The packaging and the clothing show the name behind those finds. They make the shop recognizable even when the product inside the box changes.',
        'If the dog on your sticker looked familiar while you were scrolling, that connection is intentional. You can see the packaging mascot and read more about the shop on our <a href="about.html#about-mascot-title">About page</a>. This clothing feature collects the different treatments in one place without treating every version as the same graphic.',
        'The camo badge, the two illustrated tees and the hoodie each take the name in a different direction. Putting them together shows how much room there is to play with the brand while keeping Discontinued Club at the center.'
      ]
    }
  ],
  statusParagraphs: ['The images in this post are our approved Sticker Mule print proofs, showing the artwork and its placement. They are mockups rather than photographs of the finished clothing. The camo tee and hoodie have plain backs; the white tees each have two printed sides.'],
  buyerHeading: 'Interested in one of these designs?',
  buyerParagraphs: ['There is no clothing sale or preorder attached to this post. We have not announced a price, size run or release date for these designs here. <a href="contact.html">Tell us which design you like</a> and the size you would look for. A message is feedback, not an order or a reservation.'],
  faqHeading: 'Shirt and sweatshirt questions',
  faq: [
    { question: 'Which Discontinued Club shirts have back prints?', answer: 'The white guitar-mascot tee and the white classic-car tee have both front and back prints. Both sides are pictured in this post.' },
    { question: 'What is on the back of the camo tee and hoodie?', answer: 'Both backs are plain black, with no rear print.' },
    { question: 'Are these photos of the finished clothing?', answer: 'No. These are approved Sticker Mule print proofs showing the artwork and its placement.' },
    { question: 'Can I buy these shirts or the hoodie now?', answer: 'This article is a design showcase, not a sale or preorder. Contact Discontinued Club to share interest; no price, size availability or launch date is promised here.' }
  ],
  disclosure: 'First-party design story from Discontinued Club. Approved Sticker Mule proofs are shown with the artwork intact; plain backs were confirmed by the owner.',
  sources: [{ label: 'About Discontinued Club and our packaging mascot', url: 'https://discontinuedclub.com/about.html', note: 'The shop and mascot context for this first-party story' }]
};
