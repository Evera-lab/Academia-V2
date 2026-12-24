import { shared } from '../core/shared.js';
import { NPC, PLAYABLE_HEROES } from '../data/characters.js';
import { TEXT } from '../data/uiText.js';
import { PATH } from '../world/mapLayout.js';
import { CONVO } from '../data/conversations.js';
import { QUIZ } from '../data/quizzes.js';
import { pics } from '../core/state.js';
import { tinted } from '../render/sprites.js';

// ===== Yuwanda: interior designer (sprites are in the IMG block above) =====
NPC.yuwanda = {
  name: 'Yuwanda',
  role: 'Interior Design',
  tint: '#7fd0ff',
  desc: 'A calm, elegant interior designer who studies how rooms make people feel. She quietly rearranges the academy’s furniture in her head, and she notices every crooked frame.',
  traits: ['Elegant', 'Perceptive', 'Reserved'],
  likes: ['Warm light', 'Fine fabrics', 'Tidy shelves'],
  dislikes: ['Clutter', 'Harsh lighting', 'Matching everything'],
  motto: '“A room should feel like a deep breath.”',
  sch: [
    [6, 'lounge'],
    [12, 'tree'],
    [16, 'terrace'],
    [18, 'garden'],
  ],
  talk: [
    'Hello. Forgive me, I was measuring the light in this corner.',
    'A good room listens before it speaks. I like that you do too.',
    'You have an eye for detail now. Come, I’ll show you something I’ve been planning.',
  ],
  cold: 'Not now, please. I need quiet to think.',
};
PLAYABLE_HEROES.push('yuwanda');
TEXT.heroNames.yuwanda = 'Yuwanda, Interior Designer';
TEXT.heroDesc.yuwanda = NPC.yuwanda.desc;
PATH.hall.yuwanda = [790, 600];
// Alternate final standing spots so two people never stand on exactly the same tile.
const ALT = {
  lounge: { yuwanda: [520, 745] },
  terrace: { yuwanda: [1380, 444] },
  garden: { yuwanda: [1215, 724] },
};
shared.ALT = ALT;
CONVO.yuwanda = [
  {
    id: 'light',
    title: 'The light in this hall',
    min: -100,
    start: {
      say: 'Do you see how the afternoon light pools by the windows? A room is half furniture and half light. Which do you notice first?',
      choices: [
        {
          t: 'The light. It changes the mood completely.',
          d: 5,
          r: 'Yes. Exactly. Furniture is only the stage.',
        },
        {
          t: 'The furniture. I like how it’s arranged.',
          d: 2,
          r: 'Arrangement matters too. But watch the light as well.',
        },
        {
          t: 'Honestly, neither. It’s just a room.',
          d: -4,
          face: 'sad',
          r: '“Just a room.” …I’ll try not to take that personally.',
        },
      ],
    },
  },
  {
    id: 'rug',
    title: 'The reading nook rug',
    min: 0,
    start: {
      say: 'That blue rug in the reading nook ties the whole corner together. If you could change one thing in that nook, what would it be?',
      choices: [
        {
          t: 'Add a warmer lamp beside the sofa.',
          d: 5,
          r: 'A warm lamp. Yes. Soft light invites people to stay.',
        },
        { t: 'Nothing. It’s already cozy.', d: 2, r: 'Cozy is the goal. I’m glad it works.' },
        {
          t: 'Replace the rug with something bright red.',
          d: -3,
          r: 'Red? In that nook? …That would be loud.',
        },
      ],
    },
  },
  {
    id: 'clutter',
    title: 'Too many things',
    min: 10,
    start: {
      say: 'Students leave books everywhere. Is a messy desk a creative desk, or just a messy desk?',
      choices: [
        {
          t: 'A little mess helps ideas. A little.',
          d: 3,
          r: '“A little.” I can live with that. Barely.',
        },
        {
          t: 'Tidy desk, tidy mind.',
          d: 5,
          r: 'We understand each other. Shelves first, then thoughts.',
        },
        { t: 'Mess is fine. Who cares?', d: -3, face: 'furious',
          r: 'I care. Deeply. About every stray pencil.' },
      ],
    },
  },
  {
    id: 'palette',
    title: 'Her favourite palette',
    min: 25,
    start: {
      say: 'My favourite palette is deep blue, cream and a touch of gold. Quiet, but never dull. Which colour would you add?',
      choices: [
        {
          t: 'A soft green, like a plant.',
          d: 5,
          r: 'Green. Living colour. Lovely. I’d put it in a pot by the window.',
        },
        {
          t: 'Warm terracotta.',
          d: 4,
          r: 'Terracotta warms blue beautifully. You have good instincts.',
        },
        { t: 'Neon pink.', d: -2, r: 'Neon pink… as a tiny accent, perhaps. Very tiny.' },
      ],
    },
  },
  {
    id: 'secret',
    title: 'Why she designs rooms',
    min: 45,
    start: {
      face: 'shy',
      say: 'I design rooms because I want people to feel safe walking in. A room can be a hug. Is that a silly reason?',
      choices: [
        {
          t: 'Not silly at all. I feel that here.',
          d: 8,
          face: 'loving',
          r: '…Thank you. That is the best thing someone could say about my work.',
        },
        { t: 'It’s a lovely reason.', d: 5, r: 'Lovely. I’ll keep it, then.' },
        {
          t: 'Rooms are just walls and furniture.',
          d: -7,
          face: 'sad',
          r: '…Then you haven’t been in the right room yet.',
        },
      ],
    },
  },
  {
    id: 'apology',
    title: 'Clearing the air',
    min: -100,
    repair: true,
    start: {
      face: 'sad',
      say: 'I think we’ve both been out of tune lately. I’d rather clear the air than leave it unfinished, like a half-hung curtain.',
      choices: [
        {
          t: 'I’m sorry. I wasn’t very kind.',
          d: 8,
          r: 'Thank you. Apology accepted, with gratitude.',
        },
        {
          t: 'Let’s start over. Hello again.',
          d: 7,
          r: 'A clean slate. Like an empty room. Hello.',
        },
        { t: 'Whatever.', d: -3, face: 'sad',
          r: '…I see. I’ll leave you be.' },
      ],
    },
  },
];
QUIZ.yuwanda = {
  quest: {
    q: 'Which colour sits opposite blue on the colour wheel (its complement)?',
    o: ['Orange', 'Green', 'Purple'],
    a: 0,
    hint: 'Complementary colours sit directly opposite each other: blue ↔ orange.',
  },
  bank: [
    {
      q: 'Which colours are warm?',
      o: ['Red, orange, yellow', 'Blue, green, purple', 'Grey, white, black', 'Teal, navy, mint'],
      a: 0,
      hint: 'Warm colours feel like sunlight and fire.',
    },
    {
      q: 'A small room feels bigger with…',
      o: [
        'Light colours and mirrors',
        'Dark walls and heavy curtains',
        'Lots of large furniture',
        'No lighting',
      ],
      a: 0,
      hint: 'Light colours and mirrors bounce light around.',
    },
    {
      q: 'In the 60-30-10 rule, what does the 10% usually mean?',
      o: ['Accent colour', 'Main wall colour', 'Flooring', 'Ceiling'],
      a: 0,
      hint: '60% main colour, 30% secondary, 10% accent.',
    },
    {
      q: 'What does “focal point” mean in a room?',
      o: [
        'The first thing the eye is drawn to',
        'The smallest object',
        'The door',
        'The window frame',
      ],
      a: 0,
      hint: 'A fireplace, artwork or window can anchor the whole room.',
    },
    {
      q: 'How much clear walkway is comfortable between furniture?',
      o: ['About 90 cm', 'About 10 cm', 'About 3 m', 'None'],
      a: 0,
      hint: 'Around 90 cm (3 feet) lets people pass easily.',
    },
    {
      q: 'Which lighting makes a living room feel cozy?',
      o: [
        'Warm, soft lamps',
        'One bright overhead tube',
        'Cold blue spotlights',
        'No light at all',
      ],
      a: 0,
      hint: 'Warm, layered lighting feels relaxing.',
    },
    {
      q: 'What is “texture” in interior design?',
      o: [
        'How a surface feels or looks to touch',
        'A paint brand',
        'A room’s size',
        'A type of window',
      ],
      a: 0,
      hint: 'Wool, wood and linen add texture and depth.',
    },
    {
      q: 'Where should a rug sit in a living room?',
      o: [
        'At least the front legs of the sofa on it',
        'Far from all furniture',
        'Only in the hallway',
        'Hanging on the wall',
      ],
      a: 0,
      hint: 'A rug anchors furniture so the group feels connected.',
    },
    {
      q: 'Which colour scheme uses shades of one colour?',
      o: ['Monochromatic', 'Complementary', 'Triadic', 'Random'],
      a: 0,
      hint: '“Mono” means one: a single hue in many shades.',
    },
    {
      q: 'Curtains hung higher than the window make the ceiling look…',
      o: ['Taller', 'Lower', 'Darker', 'Smaller'],
      a: 0,
      hint: 'Hanging curtains near the ceiling draws the eye up.',
    },
  ],
};
// Portrait glow/animation per expression (CSS classes that already exist in style.css).
const FACE_STYLE = {
  happy: 'calm',
  sad: 'calm',
  disappointed: 'grumpy',
  furious: 'angry',
  shy: 'shy',
  loving: 'shy',
};
// Expression shown in dialogue; no argument (or an unknown one) means the neutral portrait.
shared.yface = (k) => {
  pics.yuwanda.cur = (k && pics.yuwanda.exp[k]) || null;
};
export function buildYuwanda(raw) {
  const P = pics.yuwanda,
    T = (k) => {
      const c = tinted(raw['yuwanda_' + k]);
      c.sc = 0.41;
      return c;
    },
    R = (k) => [0, 1, 2, 3].map((i) => T(k + i));
  P.idle = R('idle_');
  P.violin = R('violin_');
  P.dnW = R('walk_front_');
  P.upW = R('walk_back_');
  R('walk_side_').forEach((c, i) => (P['side' + i] = c));
  P.down0 = P.down1 = P.down2 = P.idle[0];
  P.up0 = P.upW[0];
  P.portrait = tinted(raw.yuwanda_portrait);
  P.portrait.cls = 'calm';
  P.exp = {};
  for (const k in FACE_STYLE) {
    const c = tinted(raw['yuwanda_x_' + k]);
    c.ex = false;
    c.cls = FACE_STYLE[k];
    P.exp[k] = c;
  }
}
