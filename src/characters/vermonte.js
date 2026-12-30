import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { NPC } from '../data/characters.js';
import { PLACE } from '../world/mapLayout.js';
import { CONVO } from '../data/conversations.js';
import { QUIZ } from '../data/quizzes.js';
import { pics } from '../core/state.js';
import { tinted } from '../render/sprites.js';

shared.vermonteStep = vermonteStep;

// Vermonte: criminologist who patrols the outdoor town.
IMG.vermonte_down0 = 'assets/characters/vermonte/sprites/vermonte_down0.png';
IMG.vermonte_up0 = 'assets/characters/vermonte/sprites/vermonte_up0.png';
IMG.vermonte_side0 = 'assets/characters/vermonte/sprites/vermonte_side0.png';
IMG.vermonte_side1 = 'assets/characters/vermonte/sprites/vermonte_side1.png';
IMG.vermonte_side2 = 'assets/characters/vermonte/sprites/vermonte_side2.png';
IMG.vermonte_side3 = 'assets/characters/vermonte/sprites/vermonte_side3.png';
IMG.vermonte_side4 = 'assets/characters/vermonte/sprites/vermonte_side4.png';
IMG.vermonte_read = 'assets/characters/vermonte/animations/vermonte_read.png';
IMG.vermonte_portrait = 'assets/characters/vermonte/portrait/vermonte_portrait.png';
IMG.vermonte_x_calm = 'assets/characters/vermonte/expressions/vermonte_x_calm.png';
IMG.vermonte_x_aloof = 'assets/characters/vermonte/expressions/vermonte_x_aloof.png';
IMG.vermonte_x_smile = 'assets/characters/vermonte/expressions/vermonte_x_smile.png';
IMG.vermonte_x_angry = 'assets/characters/vermonte/expressions/vermonte_x_angry.png';
IMG.vermonte_x_laugh = 'assets/characters/vermonte/expressions/vermonte_x_laugh.png';
IMG.vermonte_x_grumpy = 'assets/characters/vermonte/expressions/vermonte_x_grumpy.png';
IMG.vermonte_x_tired = 'assets/characters/vermonte/expressions/vermonte_x_tired.png';
IMG.vermonte_x_serious = 'assets/characters/vermonte/expressions/vermonte_x_serious.png';
IMG.vermonte_x_think = 'assets/characters/vermonte/expressions/vermonte_x_think.png';
NPC.vermonte = {
  name: 'Vermonte',
  role: 'Criminology',
  tint: '#b79cff',
  desc: 'An ambitious, analytical criminologist. Observant, rational and perfectionistic, with a mysterious air and a slightly cunning side. He is determined to uncover the truth and uphold justice.',
  traits: ['Analytical', 'Observant', 'Persistent'],
  likes: ['Evidence', 'Precision', 'Honest answers'],
  dislikes: ['Assumptions', 'Carelessness', 'Injustice'],
  motto: '“The truth leaves traces. I simply refuse to stop looking.”',
  sch: [[0, 'town']],
  talk: [
    'You paused before speaking. Interesting. What did you notice?',
    'You again. Good, a second pair of eyes is useful, if they are careful ones.',
    'I don’t share my case notes with many people. Sit. Tell me what you see.',
  ],
  cold: 'I have nothing to say to you. Yet.',
};
PLACE.town = 'Outdoor Town';
CONVO.vermonte = [
  {
    id: 'well',
    title: 'The clue by the well',
    min: -100,
    start: {
      say: 'A muddy footprint by the well, and a merchant who swears nobody passed. What do you do first?',
      choices: [
        {
          t: 'Photograph and measure it before anyone steps there.',
          d: 6,
          r: 'Good. Evidence first, theories second.',
        },
        { t: 'Accuse the merchant of lying.', d: -4, r: 'On what proof? A hunch is not a case.' },
        {
          t: 'Ask the merchant when he last looked.',
          d: 3,
          r: 'Sensible. A witness can be honest and still miss things.',
        },
      ],
    },
  },
  {
    id: 'justice',
    title: 'What justice means',
    min: -100,
    start: {
      say: 'If catching the culprit meant bending one rule, would you bend it?',
      choices: [
        {
          t: 'No. A tainted method taints the verdict.',
          d: 5,
          r: 'Hm. You are firmer than you look.',
        },
        {
          t: 'Yes, any trick is fine.',
          d: -3,
          r: 'Careless. Cunning is not the same as cheating.',
        },
        {
          t: 'I would find a clever way within the rules.',
          d: 6,
          r: 'Now that is an answer I like.',
        },
      ],
    },
  },
];
QUIZ.vermonte = {
  quest: {
    q: 'What does “chain of custody” record?',
    o: ['Who handled evidence, and when', 'A suspect’s family tree', 'The length of a sentence'],
    a: 0,
    hint: 'It follows the evidence from scene to court.',
  },
  bank: [
    {
      q: 'What is criminology?',
      o: [
        'The study of crime, its causes and prevention',
        'The study of rocks',
        'The writing of laws only',
      ],
      a: 0,
      hint: 'It looks at why crime happens and how to respond.',
    },
    {
      q: 'Locard’s exchange principle says that…',
      o: ['Every contact leaves a trace', 'Every suspect confesses', 'Every witness is right'],
      a: 0,
      hint: 'Think of fibres, soil and fingerprints.',
    },
    {
      q: '“Presumption of innocence” means a person is…',
      o: ['Innocent until proven guilty', 'Guilty until cleared', 'Never put on trial'],
      a: 0,
      hint: 'The burden of proof is on the accuser.',
    },
    {
      q: 'A motive is…',
      o: ['The reason behind an act', 'The place of a crime', 'A type of evidence bag'],
      a: 0,
      hint: 'It answers “why?”.',
    },
  ],
};
const VP = [
  [600, 450],
  [800, 480],
  [830, 600],
  [800, 480],
];
shared.VI = 0;
shared.VW = 0;
shared.VN = 0;
function vermonteStep(dt) {
  const p = shared.people.vermonte;
  if (!p) return;
  p.dir = [0, 0];
  if (!shared.inTown() || Math.hypot(p.x - shared.S.x, p.y - shared.S.y) < 80) {
    p.t = 0;
    return;
  }
  if (shared.VW > 0) {
    shared.VW -= dt;
    p.t = 0;
    return;
  }
  const w = VP[shared.VI],
    ex = w[0] - p.x,
    ey = w[1] - p.y,
    d = Math.hypot(ex, ey),
    s = 60 * dt;
  if (d <= s) {
    p.x = w[0];
    p.y = w[1];
    shared.VI = (shared.VI + 1) % VP.length;
    shared.VW = 6;
    shared.VN++;
    p.t = 0;
  } else {
    p.x += (ex / d) * s;
    p.y += (ey / d) * s;
    p.dir = Math.abs(ex) * 2 > Math.abs(ey) ? [Math.sign(ex), 0] : [0, Math.sign(ey)];
    p.t += dt * 8;
  }
}
const vface = (k) => {
  pics.vermonte.cur = k ? pics.vermonte.exp[k] : null;
};
shared.vface = vface;
export function buildVermonte(raw) {
  const P = pics.vermonte,
    T = (k) => {
      const c = tinted(raw['vermonte_' + k]);
      c.sc = (k == 'read' ? 94 : k == 'up0' ? 109 : 111) / c.height;
      return c;
    };
  P.sides = 5;
  for (const k of [
    'down0',
    'up0',
    'read',
    'side0',
    'side1',
    'side2',
    'side3',
    'side4',
  ])
    P[k] = T(k);
  P.down1 = P.down2 = P.down0;
  P.portrait = tinted(raw.vermonte_portrait);
  P.portrait.cls = 'calm';
  P.portrait.who = 'vermonte';
  P.exp = {};
  const style = { angry: 'angry', grumpy: 'grumpy', smile: 'shy' };
  for (const k of ['calm', 'aloof', 'smile', 'angry', 'laugh', 'grumpy', 'tired', 'serious', 'think']) {
    const c = tinted(raw['vermonte_x_' + k]);
    c.ex = false;
    c.cls = style[k] || 'calm';
    c.who = 'vermonte';
    P.exp[k] = c;
  }
}
