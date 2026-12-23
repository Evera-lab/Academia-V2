import { shared } from '../core/shared.js';
import {
  subjProg,
  lroot,
  lhead,
  learnExit,
  lsDone,
  lstars,
  learnSlides,
} from './learningStudio.js';
import { SUBJ } from '../data/courseContent.js';
import { shuffle, gainXp, mood } from '../characters/affectionAndTalk.js';
import { face } from '../ui/characterPanels.js';
import { characterName } from '../render/drawScene.js';
import { ITEMS } from '../ui/inventoryBag.js';
import { NPC } from '../data/characters.js';

shared.learnPlay = learnPlay;

// ===== Levels: Easy / Medium / Hard. Random questions every round, no locks =====
export const TIERS = [
  ['easy', 'Easy', '🌱', 'Warm-up questions', 20],
  ['mid', 'Medium', '🔥', 'A fair challenge', 30],
  ['hard', 'Hard', '💎', 'For true masters', 45],
];
export const rnd = (a, b) => (a + Math.random() * (b - a + 1)) | 0;
export const pick = (a) => a[(Math.random() * a.length) | 0];
export const NQ = (q, a, e) => ({ t: 'num', q, a: String(a), e });
// Generators make endless new numbers. GEN[subject][level] = list of makers.
export const GEN = {
  math: [
    [
      () => {
        const d = pick([2, 3, 4, 5]),
          n = rnd(1, d - 1),
          k = rnd(2, 6),
          T = d * k;
        return NQ(
          'What is ' + n + '/' + d + ' of ' + T + '?',
          k * n,
          T + ' ÷ ' + d + ' = ' + k + ', then ' + k + ' × ' + n + ' = ' + k * n + '.',
        );
      },
      () => {
        const a = rnd(3, 12),
          b = rnd(2, 9);
        return NQ(
          'A rectangle is ' + a + ' cm by ' + b + ' cm. What is its area in cm²?',
          a * b,
          a + ' × ' + b + ' = ' + a * b + '.',
        );
      },
      () => {
        const a = rnd(12, 60),
          b = rnd(12, 60);
        return NQ(a + ' + ' + b + ' = ?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.');
      },
    ],
    [
      () => {
        const x = rnd(3, 20),
          b = rnd(2, 15);
        return NQ(
          'x + ' + b + ' = ' + (x + b) + '. What is x?',
          x,
          x + b + ' − ' + b + ' = ' + x + '.',
        );
      },
      () => {
        const x = rnd(2, 12),
          a = rnd(2, 9);
        return NQ(a + 'x = ' + a * x + '. What is x?', x, a * x + ' ÷ ' + a + ' = ' + x + '.');
      },
      () => {
        const s = rnd(3, 9),
          r = rnd(2, 3),
          p = [s, s * r, s * r * r, s * r * r * r];
        return NQ(
          p.join(', ') + ', … What comes next?',
          p[3] * r,
          'Each number is multiplied by ' + r + '.',
        );
      },
      () => {
        const a = rnd(30, 90),
          b = rnd(30, 170 - a);
        return NQ(
          'Two angles of a triangle are ' + a + '° and ' + b + '°. What is the third?',
          180 - a - b,
          '180 − ' + a + ' − ' + b + ' = ' + (180 - a - b) + '.',
        );
      },
    ],
    [
      () => {
        const x = rnd(2, 15),
          a = rnd(2, 9),
          b = rnd(1, 20);
        return NQ(
          a + 'x + ' + b + ' = ' + (a * x + b) + '. What is x?',
          x,
          'Subtract ' + b + ', then divide by ' + a + ': x = ' + x + '.',
        );
      },
      () => {
        const b = 2 * rnd(2, 10),
          h = rnd(3, 12);
        return NQ(
          'A triangle has base ' + b + ' cm and height ' + h + ' cm. What is its area in cm²?',
          (b * h) / 2,
          '½ × ' + b + ' × ' + h + ' = ' + (b * h) / 2 + '.',
        );
      },
      () => {
        const p = pick([10, 20, 25, 50]),
          T = pick([40, 80, 120, 200]);
        return NQ(
          'What is ' + p + '% of ' + T + '?',
          (T * p) / 100,
          p + '/100 × ' + T + ' = ' + (T * p) / 100 + '.',
        );
      },
      () => {
        const s = rnd(3, 12);
        return NQ(
          'A square has a perimeter of ' + 4 * s + ' cm. What is its area in cm²?',
          s * s,
          'Side = ' + 4 * s + ' ÷ 4 = ' + s + ', so area = ' + s * s + '.',
        );
      },
    ],
  ],
  arch: [
    [
      () => {
        const c = rnd(2, 9);
        return NQ(
          'On a 1 : 50 plan, a wall is ' + c + ' cm long. How long is the real wall in cm?',
          c * 50,
          c + ' × 50 = ' + c * 50 + '.',
        );
      },
    ],
    [
      () => {
        const c = rnd(2, 9);
        return NQ(
          'On a 1 : 100 plan, a room is ' + c + ' cm wide. How many metres is it in real life?',
          c,
          c + ' × 100 = ' + c * 100 + ' cm = ' + c + ' m.',
        );
      },
    ],
    [
      () => {
        const m = rnd(2, 8);
        return NQ(
          'A room is ' +
            m +
            ' m wide in real life. On a 1 : 50 plan, how many cm wide is it drawn?',
          m * 2,
          m * 100 + ' cm ÷ 50 = ' + m * 2 + ' cm.',
        );
      },
    ],
  ],
};
// Extra question banks, one string each: 'question|right answer|wrong|wrong|wrong|explanation'
export const BANK = {
  math: [[], [], []],
  english: [
    [
      'Which word is a noun?|library|run|quickly|blue|A noun names a place, person or thing.',
      'What is the plural of “child”?|children|childs|childes|childrens|It is an irregular plural.',
      'Which word is a verb?|jump|table|green|slowly|Jump is an action.',
    ],
    [
      'She ___ her homework yesterday.|did|do|done|doing|The past of “do” is “did”.',
      'Which sentence is in the future tense?|We will travel tomorrow.|We travelled.|We travel daily.|We are travelling.|Will + verb makes the future.',
      'What is the opposite of “brave”?|cowardly|bold|strong|kind|Cowardly is the antonym.',
    ],
    [
      'Which is punctuated correctly?|“Wait,” she said, “I’m coming.”|“Wait” she said “I’m coming”.|Wait, she said, I’m coming.|“Wait, she said, I’m coming.”|Commas separate speech from the speaker.',
      '___ raining outside. (It is)|It’s|Its|Its’|Is|It’s means “it is”.',
      '“Time is a thief” is an example of…|a metaphor|a simile|a rhyme|a question|A metaphor compares without “like” or “as”.',
    ],
  ],
  science: [
    [
      'Which planet do we live on?|Earth|Mars|Venus|Jupiter|We live on Earth.',
      'Frozen water is called…|ice|steam|vapour|smoke|Ice is solid water.',
      'Which sense uses the nose?|Smell|Taste|Sight|Hearing|The nose detects smells.',
    ],
    [
      'Animals that eat only plants are…|herbivores|carnivores|omnivores|predators|Herbi means plant.',
      'What gas do we breathe out?|Carbon dioxide|Oxygen|Helium|Hydrogen|We exhale carbon dioxide.',
      'Sound travels fastest through…|a solid|a gas|a vacuum|the air|Solid particles are packed closest.',
    ],
    [
      'What is the chemical formula of water?|H₂O|CO₂|O₂|HO|Two hydrogen and one oxygen.',
      'A force that slows sliding objects is…|friction|gravity|magnetism|light|Friction opposes motion.',
      'In a food chain, a producer is a…|plant|lion|hawk|snake|Plants make their own food.',
    ],
  ],
  geology: [
    [
      'Which natural mineral is hardest?|Diamond|Quartz|Talc|Gypsum|Diamond scores 10.',
      'Which is a sedimentary rock?|Sandstone|Granite|Marble|Basalt|It forms from sand layers.',
      'Lava is molten rock…|above ground|deep underground|in the sky|in the ocean only|Magma becomes lava on the surface.',
    ],
    [
      'Marble forms from…|limestone|granite|obsidian|sandstone|Heat and pressure change limestone.',
      'Lava that cools very fast forms…|tiny crystals or glass|huge crystals|fossils|sediment|There is no time for big crystals.',
      'A scientist who studies rocks is a…|geologist|biologist|chemist|astronomer|Geo means Earth.',
    ],
    [
      'What is quartz’s hardness on the Mohs scale?|7|3|5|10|Quartz is 7.',
      'Weathering and erosion…|break down and carry rock|melt rock|make fossils|create diamonds|They make sediment.',
      'Moving plate boundaries cause…|earthquakes and volcanoes|tides|seasons|rainbows|Moving plates release stress.',
    ],
  ],
  design: [
    [
      'Which colour is warm?|Red|Blue|Green|Violet|Red, orange and yellow are warm.',
      'What is a rug for?|Anchoring the furniture group|Holding up the roof|Letting in light|Cooling the room|Rugs group seating together.',
      'Cushions are usually part of the…|accent colour|main wall colour|ceiling|floor|Small touches are the 10%.',
    ],
    [
      'Cool colours make a room feel…|calm|cosy|hot|cramped|Blue and green feel calm.',
      'Which light suits a workroom best?|Cooler white|Dim candles|Coloured party bulbs|No light|Cooler light keeps you alert.',
      'A mirror helps a small room by…|bouncing light around|adding weight|hiding the door|cooling the air|It reflects daylight deeper in.',
    ],
    [
      'In the 60-30-10 rule, what is the 30%?|The secondary colour|The main colour|The accent|The ceiling|Sofa and curtains are typical.',
      'A triadic scheme uses colours that are…|evenly spaced on the wheel|side by side|directly opposite|all one hue|Three evenly spaced hues.',
      'Seating is best arranged toward…|the focal point|a blank wall|the door|the corner|Everything faces the star of the room.',
    ],
  ],
  arch: [
    [
      'A floor plan is seen from…|above|below|the side|inside a wall|A plan is a top-down view.',
      'Which material is strong when squeezed?|Stone|Rope|Paper|Cloth|Stone resists compression.',
      'A door on a plan is drawn as…|a gap with an arc|a thick wall|a circle|a star|The arc shows how it swings.',
    ],
    [
      'A beam carries weight…|sideways to the columns|up into the sky|nowhere|into the roof|Beams pass load to columns.',
      'Which handles tension best?|Steel|Chalk|Glass|Clay|Steel can be stretched safely.',
      'A 1 : 50 scale means 1 cm is…|50 cm|5 cm|500 cm|150 cm|Multiply by 50.',
    ],
    [
      'An arch is strong because it…|spreads load along its curve|is very light|needs no support|is made of glass|Load turns into compression.',
      'Foundations are wide because they…|spread weight over the soil|hold windows|carry roof tiles|look nice|Spreading weight lowers ground pressure.',
      'The load on a building includes…|its own weight and its contents|only people|only wind|nothing|All weights count.',
    ],
  ],
};
export const parseQ = (s) => {
  const p = s.split('|');
  return { q: p[0], o: p.slice(1, -1), a: 0, e: p[p.length - 1] };
};
function learnPlay(s, k) {
  const P = subjProg(s);
  P.tier = P.tier || {};
  const T = (P.tier[k] = P.tier[k] || { runs: 0, best: 0, seen: {} });
  T.seen = T.seen || {};
  const pool = [
      ...(SUBJ[s].lessons[k] ? SUBJ[s].lessons[k].qs : []),
      ...(BANK[s] ? BANK[s][k] : []).map(parseQ),
    ],
    g = GEN[s] ? GEN[s][k] : null,
    nGen = s == 'math' ? 5 : g ? 2 : 0,
    want = 5 - nGen;
  let idx = pool.map((_, i) => i).filter((i) => !T.seen[i]);
  if (idx.length < want) {
    T.seen = {};
    idx = pool.map((_, i) => i);
  }
  const items = shuffle(idx)
    .slice(0, want)
    .map((i) => {
      T.seen[i] = 1;
      return { ...pool[i], ord: null, tok: null, sel: null };
    });
  for (let i = 0; i < nGen; i++) items.push(pick(g)());
  const q = shuffle(items).map((x, i) => ({ ...x, id: i }));
  shared.LQ = { s, li: k, tier: k, q, i: 0, first: 0, total: q.length, miss: new Set() };
  shared.learnAsk();
}
shared.learnStart = (s) => shared.learnHome(s);
shared.learnHome = function (s) {
  shared.LQ = null;
  shared.LNUM = null;
  const D = SUBJ[s],
    P = subjProg(s),
    r = lroot(s);
  lhead(r, s, D.name, learnExit);
  const m = shared.el('div', 'lm'),
    hero = shared.el('div', 'lhero');
  hero.append(face(D.teacher, 'pf'));
  const say = shared.el('div', 'lsay');
  say.append(shared.el('b', '', characterName(D.teacher)), document.createTextNode(D.line));
  const n = lsDone(s),
    mt = shared.el('div', 'lmeter'),
    mi = shared.el('i');
  mi.style.width = Math.round((n / 3) * 100) + '%';
  mt.append(mi);
  say.append(
    mt,
    shared.el('div', 'lsub', n + ' of 3 levels complete · every round has new random questions'),
  );
  hero.append(say);
  m.append(hero);
  const cards = shared.el('div', 'lcards');
  TIERS.forEach((t, k) => {
    const T = (P.tier || {})[k] || { runs: 0, best: 0 },
      c = shared.el('div', 'lcard');
    c.append(
      shared.el('div', 'lnum', t[2] + ' ' + t[1]),
      shared.el('div', 'lct', t[3]),
      shared.el('div', 'lsub', T.runs ? 'Played ' + T.runs + '×' : 'Not played yet'),
      shared.el('div', 'lstars', lstars(T.best || 0)),
    );
    c.onclick = () => shared.learnPlay(s, k);
    cards.append(c);
  });
  m.append(cards);
  m.append(shared.el('p', 'lsub', '📖 Study notes (optional, always open)'));
  const nt = shared.el('div', 'lcards');
  D.lessons.forEach((l, i) => {
    const c = shared.el('div', 'lcard');
    c.append(
      shared.el('div', 'lnum', 'Note ' + (i + 1)),
      shared.el('div', 'lct', l.t),
      shared.el('div', 'lsub', l.s),
    );
    c.onclick = () => learnSlides(s, i, 0);
    nt.append(c);
  });
  m.append(nt);
  if (P.badge) m.append(shared.el('p', 'lsub', '★ Mastery charm earned: ' + ITEMS[D.badge].n));
  r.append(m);
};
{
  const _la = shared.learnAsk;
  shared.learnAsk = function (fb) {
    _la(fb);
    if (shared.LQ && shared.LQ.tier != null) {
      const t = document.querySelector('#learn .lt');
      if (t)
        t.textContent = TIERS[shared.LQ.tier][2] + ' ' + TIERS[shared.LQ.tier][1] + ' · Practice';
    }
  };
}
shared.learnEnd = function () {
  const { s, tier: k } = shared.LQ,
    D = SUBJ[s],
    P = subjProg(s),
    T = P.tier[k],
    r = lroot(s),
    acc = shared.LQ.first / shared.LQ.total,
    stars = acc >= 0.9 ? 3 : acc >= 0.6 ? 2 : 1,
    first = !T.best;
  T.best = Math.max(T.best || 0, stars);
  T.runs = (T.runs || 0) + 1;
  P.done[D.lessons[k].id] = T.best;
  const xp = first ? TIERS[k][4] + stars * 5 : 8;
  P.xp += xp;
  const lv = gainXp(xp);
  let bond = '',
    extra = '';
  if (first && NPC[D.teacher]) bond = mood(D.teacher, 3);
  if (!P.badge && lsDone(s) == D.lessons.length) {
    P.badge = 1;
    const ok = shared.addItem(D.badge);
    extra =
      '\n\n★ Mastery charm earned: ' +
      ITEMS[D.badge].n +
      (ok ? ' (in your Bag)' : ' (Bag is full!)');
  }
  lhead(r, s, TIERS[k][1] + ' complete', () => shared.learnHome(s), '← Levels');
  const m = shared.el('div', 'lm'),
    c = shared.el('div', 'lres');
  c.append(
    shared.el('div', 'big', lstars(stars)),
    shared.el('h2', '', D.done[stars - 1]),
    shared.el(
      'p',
      '',
      shared.LQ.first +
        ' of ' +
        shared.LQ.total +
        ' right on the first try\n+' +
        xp +
        ' XP' +
        lv +
        (bond ? '\n' + bond : '') +
        extra,
    ),
  );
  m.append(c);
  const f = shared.el('div', 'lfoot'),
    again = shared.el('button', 'go', 'New ' + TIERS[k][1] + ' questions'),
    back = shared.el('button', '', 'Choose level');
  again.onclick = () => shared.learnPlay(s, k);
  back.onclick = () => shared.learnHome(s);
  f.append(again, back);
  m.append(f);
  r.append(m);
  shared.LQ = null;
};
