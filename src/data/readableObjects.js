// Readable objects in the academy (position + pages of text).
// An object with an `action` opens that function (e.g. the Japanese study hub) instead of pages.
// readable objects
export const THINGS = [
  {
    n: 'West bookshelves',
    x: 455,
    y: 305,
    pages: [
      'THE LITTLE BOOK OF WORDS\n\nA noun names a person, place or thing. A verb shows an action.',
      'In the simple present, he, she and it take a verb ending in -s: “She reads.” “He walks.”',
      'Library comes from the Latin word liber, which means book.',
    ],
  },
  {
    n: 'Language study table',
    x: 440,
    y: 355,
    pages: [
      'FRACTIONS AT HOME\n\nThe bottom number says how many equal parts there are. The top number says how many you take.',
      'To find 2/5 of 20: split 20 into 5 groups of 4, then take 2 groups. That is 8.',
    ],
  },
  {
    n: 'Golden armillary globe',
    x: 840,
    y: 315,
    pages: [
      'The rings of an armillary sphere model circles in the sky, such as the equator and the path of the Sun.',
      'Astronomers used instruments like this for many centuries to study where the stars are.',
    ],
  },
  {
    n: 'Grand arched windows',
    x: 840,
    y: 285,
    pages: ['The tall arched windows let in daylight, so readers need fewer candles.'],
  },
  {
    n: 'Language classroom board',
    x: 1390,
    y: 300,
    r: 160,
    pages: [
      'LEARN LANGUAGES\n\nExplore cultures and build a global mind.',
      'Arthur counts books in the Library in the morning. Felix starts his day among the plants in the Ancient Forest.',
    ],
  },
  {
    n: 'East study journal',
    x: 1360,
    y: 735,
    pages: [
      'HOW PLANTS EAT\n\nPlants make food by photosynthesis, using water, carbon dioxide and light.',
      'Photosynthesis also releases oxygen, which we breathe.',
    ],
  },
  {
    n: 'Marble bust',
    x: 1590,
    y: 660,
    r: 210,
    pages: [
      'The plaque reads: “To the first librarian, who let every visitor borrow one more book.”',
    ],
  },
  { n: 'Japanese lectern 日本語', x: 460, y: 690, action: 'japaneseHub' },
];
