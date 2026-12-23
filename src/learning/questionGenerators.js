import { shared } from '../core/shared.js';
import { shuffle, gainXp } from '../characters/affectionAndTalk.js';
import { GEN, rnd, NQ, pick, TIERS } from './difficultyLevels.js';
import { subjProg } from './learningStudio.js';
import { JP, kata } from '../data/japaneseCourse.js';
import { romShown, jbar, jbox, jpMastered } from './japaneseStudy.js';
import { bagCount } from '../ui/inventoryBag.js';

shared.jpGen = jpGen;

// ===== Generated questions for every subject (templates + data tables, endless combinations) =====
const MCQ = (q, r, pool, e, n = 3) => ({
  q,
  o: [r, ...shuffle([...new Set(pool)].filter((x) => x != r)).slice(0, n)],
  a: 0,
  e,
});
// math + architecture: more number makers
GEN.math[0].push(
  () => {
    const a = rnd(3, 12),
      b = rnd(3, 12);
    return NQ(a + ' × ' + b + ' = ?', a * b, a + ' × ' + b + ' = ' + a * b + '.');
  },
  () => {
    const a = rnd(30, 99),
      b = rnd(10, a - 1);
    return NQ(a + ' − ' + b + ' = ?', a - b, a + ' − ' + b + ' = ' + (a - b) + '.');
  },
);
GEN.math[1].push(
  () => {
    const m = rnd(6, 20),
      a = rnd(2, m + 3),
      b = rnd(2, m + 3),
      c = 3 * m - a - b;
    return NQ(
      'What is the mean (average) of ' + a + ', ' + b + ' and ' + c + '?',
      m,
      'Total ' + (a + b + c) + ' ÷ 3 = ' + m + '.',
    );
  },
  () => {
    const a = rnd(3, 15),
      b = rnd(3, 15);
    return NQ(
      'A rectangle is ' + a + ' cm by ' + b + ' cm. What is its perimeter in cm?',
      2 * (a + b),
      '2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + '.',
    );
  },
);
GEN.math[2].push(() => {
  const a = rnd(2, 9),
    b = rnd(2, 9),
    k = rnd(2, 6);
  return NQ(
    'Pens cost $' +
      a +
      ' each and books cost $' +
      b +
      ' each. How much do ' +
      k +
      ' pens and ' +
      k +
      ' books cost in dollars?',
    k * (a + b),
    k + ' × (' + a + ' + ' + b + ') = ' + k * (a + b) + '.',
  );
});
GEN.arch[0].push(() => {
  const w = rnd(2, 9),
    l = rnd(3, 12);
  return NQ(
    'A room is ' + w + ' m by ' + l + ' m. What is its floor area in m²?',
    w * l,
    w + ' × ' + l + ' = ' + w * l + '.',
  );
});
GEN.arch[1].push(
  () => {
    const w = rnd(3, 12),
      h = rnd(2, 4);
    return NQ(
      'A wall is ' + w + ' m long and ' + h + ' m high. What is its area in m²?',
      w * h,
      w + ' × ' + h + ' = ' + w * h + '.',
    );
  },
  () => {
    const n = rnd(2, 6),
      k = rnd(2, 9);
    return NQ(
      'A roof load of ' +
        n * k +
        ' kN is shared equally by ' +
        n +
        ' columns. How many kN does each carry?',
      k,
      n * k + ' ÷ ' + n + ' = ' + k + '.',
    );
  },
);
GEN.arch[2].push(() => {
  const a = rnd(3, 8),
    b = rnd(3, 8),
    c = rnd(2, 5);
  return NQ(
    'A floor is ' +
      a +
      ' m by ' +
      b +
      ' m and must carry ' +
      c +
      ' kN per m². What is the total load in kN?',
    a * b * c,
    a + ' × ' + b + ' × ' + c + ' = ' + a * b * c + '.',
  );
});
const ROLE = [
  ['column', 'carries weight down to the foundation'],
  ['beam', 'carries weight sideways to the columns'],
  ['foundation', 'spreads the building’s weight over the ground'],
  ['arch', 'turns load into compression along its curve'],
  ['lintel', 'spans the opening above a door or window'],
  ['buttress', 'pushes back against a wall’s sideways force'],
];
const MAT = [
  ['stone', 'squeezing (compression)'],
  ['concrete', 'squeezing (compression)'],
  ['steel', 'stretching (tension)'],
  ['rope', 'stretching (tension)'],
  ['brick', 'squeezing (compression)'],
];
GEN.arch[0].push(() => {
  const r = pick(ROLE);
  return MCQ(
    'What does a ' + r[0] + ' do?',
    r[1],
    ROLE.map((x) => x[1]),
    'A ' + r[0] + ' ' + r[1] + '.',
  );
});
GEN.arch[1].push(() => {
  const m = pick(MAT);
  return MCQ(
    'Which kind of force does ' + m[0] + ' resist best?',
    m[1],
    ['squeezing (compression)', 'stretching (tension)'],
    m[0][0].toUpperCase() + m[0].slice(1) + ' is best at ' + m[1] + '.',
    1,
  );
});
GEN.arch[2].push(
  () => {
    const r = pick(ROLE);
    return MCQ(
      'Which part ' + r[1] + '?',
      r[0],
      ROLE.map((x) => x[0]),
      'That is the ' + r[0] + '.',
    );
  },
  () => {
    const c = rnd(2, 9);
    return NQ(
      'On a 1 : 20 plan, a beam is ' + c + ' cm long. How long is the real beam in cm?',
      c * 20,
      c + ' × 20 = ' + c * 20 + '.',
    );
  },
);
// English
const V = [
    ['go', 'went', 'gone'],
    ['write', 'wrote', 'written'],
    ['eat', 'ate', 'eaten'],
    ['see', 'saw', 'seen'],
    ['take', 'took', 'taken'],
    ['swim', 'swam', 'swum'],
    ['run', 'ran', 'run'],
    ['buy', 'bought', 'bought'],
  ],
  PL = [
    ['child', 'children'],
    ['mouse', 'mice'],
    ['foot', 'feet'],
    ['box', 'boxes'],
    ['city', 'cities'],
    ['leaf', 'leaves'],
    ['tooth', 'teeth'],
    ['man', 'men'],
    ['bus', 'buses'],
    ['baby', 'babies'],
  ],
  SY = [
    ['happy', 'joyful'],
    ['big', 'enormous'],
    ['fast', 'quick'],
    ['small', 'tiny'],
    ['smart', 'clever'],
    ['begin', 'start'],
    ['tired', 'sleepy'],
    ['pretty', 'beautiful'],
  ],
  AN = [
    ['hot', 'cold'],
    ['ancient', 'modern'],
    ['brave', 'cowardly'],
    ['early', 'late'],
    ['empty', 'full'],
    ['heavy', 'light'],
    ['wide', 'narrow'],
    ['noisy', 'quiet'],
  ],
  AG = [
    ['She', 'walks', 'walk'],
    ['He', 'plays', 'play'],
    ['They', 'walk', 'walks'],
    ['The dogs', 'run', 'runs'],
    ['My sister', 'reads', 'read'],
    ['We', 'sing', 'sings'],
    ['The bird', 'sings', 'sing'],
    ['Birds', 'sing', 'sings'],
  ],
  HM = [
    ['___ going to the park. (They are)', 'They’re', ['Their', 'There']],
    ['The dog wagged ___ tail.', 'its', ['it’s', 'its’']],
    ['Put the box over ___.', 'there', ['their', 'they’re']],
    ['___ my turn to speak. (It is)', 'It’s', ['Its', 'Its’']],
    ['Is this ___ coat? (belonging to you)', 'your', ['you’re', 'yoor']],
    ['___ late for school. (You are)', 'You’re', ['Your', 'Yore']],
  ];
const wclass = (kinds) => () => {
  const A = pick(['tall', 'quiet', 'old', 'bright', 'happy']),
    N = pick(['tower', 'library', 'teacher', 'garden', 'student']),
    B = pick(['waited', 'stood', 'rested']),
    D = pick(['quietly', 'patiently', 'proudly']),
    k = pick(kinds),
    W = { adjective: A, noun: N, verb: B, adverb: D };
  return MCQ(
    'Which word is the ' + k + '?  “The ' + A + ' ' + N + ' ' + B + ' ' + D + '.”',
    W[k],
    [A, N, B, D],
    '“' + W[k] + '” is the ' + k + '.',
  );
};
const bld = () => {
  const S = pick([
      ['The girl', 'reads'],
      ['The students', 'read'],
      ['Evelyn', 'reads'],
      ['My friends', 'read'],
    ]),
    O = pick(['a book', 'a story', 'the letter']),
    P = pick(['in the library', 'at home', 'in the garden', 'every day']),
    w = (S[0] + ' ' + S[1] + ' ' + O + ' ' + P).split(' ');
  return {
    t: 'build',
    q: 'Build the sentence.',
    w,
    x: [S[1] == 'reads' ? 'read' : 'reads'],
    e: '“' + w.join(' ') + '.”',
  };
};
GEN.english = [
  [
    () => {
      const p = pick(PL);
      return MCQ(
        'What is the plural of “' + p[0] + '”?',
        p[1],
        [...PL.map((x) => x[1]), p[0] + 's'],
        p[0] + ' → ' + p[1] + '.',
      );
    },
    () => {
      const s = pick(SY);
      return MCQ(
        'Which word means the same as “' + s[0] + '”?',
        s[1],
        [...SY, ...AN].map((x) => x[1]),
        s[0] + ' ≈ ' + s[1] + '.',
      );
    },
    wclass(['noun', 'verb', 'adjective']),
  ],
  [
    () => {
      const v = pick(V);
      return MCQ(
        'What is the past tense of “' + v[0] + '”?',
        v[1],
        [...V.map((x) => x[1]), v[0] + 'ed'],
        v[0] + ' → ' + v[1] + '.',
      );
    },
    () => {
      const a = pick(AN);
      return MCQ(
        'What is the opposite of “' + a[0] + '”?',
        a[1],
        [...AN, ...SY].map((x) => x[1]),
        a[0] + ' ↔ ' + a[1] + '.',
      );
    },
    () => {
      const g = pick(AG);
      return MCQ(
        g[0] + ' ___ every day.',
        g[1],
        [g[2]],
        'With “' + g[0].toLowerCase() + '” we say “' + g[1] + '”.',
        1,
      );
    },
  ],
  [
    bld,
    () => {
      const h = pick(HM);
      return { q: h[0], o: [h[1], ...h[2]], a: 0, e: 'The right word is “' + h[1] + '”.' };
    },
    wclass(['noun', 'verb', 'adjective', 'adverb']),
    () => {
      const v = pick(V),
        pp = Math.random() < 0.5;
      return MCQ(
        pp ? 'I have ___ it before. (' + v[0] + ')' : 'Yesterday I ___ it. (' + v[0] + ')',
        pp ? v[2] : v[1],
        [v[0], v[1], v[2], v[0] + 'ing'],
        pp
          ? 'After “have”, use the past participle: ' + v[2] + '.'
          : 'Yesterday needs the simple past: ' + v[1] + '.',
      );
    },
  ],
];
// Science
const PLN = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'],
  ST = [
    ['ice', 'solid'],
    ['water', 'liquid'],
    ['steam', 'gas'],
    ['oxygen', 'gas'],
    ['milk', 'liquid'],
    ['rock', 'solid'],
    ['helium', 'gas'],
    ['oil', 'liquid'],
  ],
  DI = [
    ['cow', 'herbivore'],
    ['lion', 'carnivore'],
    ['bear', 'omnivore'],
    ['rabbit', 'herbivore'],
    ['shark', 'carnivore'],
    ['pig', 'omnivore'],
    ['eagle', 'carnivore'],
    ['deer', 'herbivore'],
  ],
  OR = [
    ['heart', 'pumps blood'],
    ['lungs', 'take in oxygen'],
    ['brain', 'controls the body'],
    ['stomach', 'digests food'],
    ['bones', 'support the body'],
    ['skin', 'protects the body'],
  ],
  FC = [
    ['Grass', 'Grasshopper', 'Frog', 'Snake', 'Hawk'],
    ['Algae', 'Small fish', 'Big fish', 'Heron'],
    ['Leaf', 'Caterpillar', 'Bird', 'Hawk'],
  ],
  PR = [
    ['iron', 'is attracted by a magnet'],
    ['copper', 'conducts electricity well'],
    ['glass', 'lets light through'],
    ['rubber', 'is a good insulator'],
    ['sponge', 'soaks up water'],
  ];
GEN.science = [
  [
    () => {
      const i = rnd(0, 7);
      return MCQ(
        'Which planet is number ' + (i + 1) + ' from the Sun?',
        PLN[i],
        PLN,
        PLN[i] + ' is number ' + (i + 1) + '.',
      );
    },
    () => {
      const s = pick(ST);
      return MCQ(
        'What state of matter is ' + s[0] + ' at room temperature?',
        s[1],
        ['solid', 'liquid', 'gas'],
        s[0][0].toUpperCase() + s[0].slice(1) + ' is a ' + s[1] + '.',
        2,
      );
    },
    () => {
      const d = pick(DI);
      return MCQ(
        'A ' + d[0] + ' is a…',
        d[1],
        ['herbivore', 'carnivore', 'omnivore'],
        'A ' + d[0] + ' is a ' + d[1] + '.',
        2,
      );
    },
  ],
  [
    () => {
      const i = rnd(0, 6);
      return MCQ(
        'Which planet comes right after ' + PLN[i] + ', moving away from the Sun?',
        PLN[i + 1],
        PLN,
        PLN[i + 1] + ' follows ' + PLN[i] + '.',
      );
    },
    () => {
      const o = pick(OR);
      return MCQ(
        'What do the ' + o[0] + ' do?'.replace('the ' + o[0] + ' do', 'the ' + o[0] + ' do'),
        o[1],
        OR.map((x) => x[1]),
        'The ' + o[0] + ' ' + o[1] + '.',
      );
    },
    () => {
      const c = pick(FC),
        w = c.slice(0, rnd(3, c.length));
      return {
        t: 'build',
        q: 'Order this food chain, starting with the producer.',
        w,
        x: [],
        e: w.join(' → ') + '.',
      };
    },
  ],
  [
    () => {
      const t = rnd(2, 6),
        v = rnd(10, 90);
      return NQ(
        'A car travels ' + v * t + ' km in ' + t + ' hours. What is its speed in km/h?',
        v,
        v * t + ' ÷ ' + t + ' = ' + v + '.',
      );
    },
    () => {
      const m = rnd(2, 9),
        a = rnd(2, 9);
      return NQ(
        'A ' + m + ' kg object accelerates at ' + a + ' m/s². What force in newtons (F = m × a)?',
        m * a,
        m + ' × ' + a + ' = ' + m * a + ' N.',
      );
    },
    () => {
      const d = rnd(2, 9),
        v = rnd(2, 8);
      return NQ(
        'A block has a mass of ' +
          d * v +
          ' g and a volume of ' +
          v +
          ' cm³. What is its density in g/cm³?',
        d,
        d * v + ' ÷ ' + v + ' = ' + d + '.',
      );
    },
    () => {
      const p = pick(PR);
      return MCQ(
        'Which material ' + p[1] + '?',
        p[0],
        PR.map((x) => x[0]),
        p[0][0].toUpperCase() + p[0].slice(1) + ' ' + p[1] + '.',
      );
    },
  ],
];
// Geology
const RK = [
    ['granite', 'igneous'],
    ['basalt', 'igneous'],
    ['obsidian', 'igneous'],
    ['pumice', 'igneous'],
    ['sandstone', 'sedimentary'],
    ['limestone', 'sedimentary'],
    ['shale', 'sedimentary'],
    ['coal', 'sedimentary'],
    ['marble', 'metamorphic'],
    ['slate', 'metamorphic'],
    ['gneiss', 'metamorphic'],
    ['quartzite', 'metamorphic'],
  ],
  MOHS = [
    ['talc', 1],
    ['gypsum', 2],
    ['calcite', 3],
    ['fluorite', 4],
    ['apatite', 5],
    ['feldspar', 6],
    ['quartz', 7],
    ['topaz', 8],
    ['corundum', 9],
    ['diamond', 10],
  ],
  MT = [
    ['limestone', 'marble'],
    ['shale', 'slate'],
    ['sandstone', 'quartzite'],
    ['granite', 'gneiss'],
  ],
  FS = ['Trilobite', 'Ammonite', 'Fern leaf', 'Fish', 'Seashell', 'Dinosaur bone'];
GEN.geology = [
  [
    () => {
      const r = pick(RK);
      return MCQ(
        'Which rock family does ' + r[0] + ' belong to?',
        r[1],
        ['igneous', 'sedimentary', 'metamorphic'],
        r[0][0].toUpperCase() + r[0].slice(1) + ' is ' + r[1] + '.',
        2,
      );
    },
    () => {
      const [a, b] = shuffle(MOHS).slice(0, 2),
        h = a[1] > b[1] ? a : b;
      return MCQ(
        'Which mineral is harder, ' + a[0] + ' or ' + b[0] + '?',
        h[0],
        [a[0], b[0]],
        h[0][0].toUpperCase() + h[0].slice(1) + ' is harder.',
        1,
      );
    },
  ],
  [
    () => {
      const m = pick(MOHS);
      return NQ(
        'What is the Mohs hardness of ' + m[0] + '?',
        m[1],
        m[0][0].toUpperCase() + m[0].slice(1) + ' scores ' + m[1] + '.',
      );
    },
    () => {
      const t = pick(MT);
      return MCQ(
        'Heat and pressure change ' + t[0] + ' into…',
        t[1],
        MT.map((x) => x[1]),
        t[0] + ' → ' + t[1] + '.',
      );
    },
    () => {
      const w = ['Crust', 'Mantle', 'Outer core', 'Inner core'];
      return {
        t: 'build',
        q: 'Order the Earth’s layers from the surface to the centre.',
        w,
        x: [],
        e: w.join(' → ') + '.',
      };
    },
  ],
  [
    () => {
      const f = shuffle(FS).slice(0, 3);
      return MCQ(
        'Rock layers from top to bottom hold: ' +
          f.join(', ') +
          '. Which fossil is the oldest (layers undisturbed)?',
        f[2],
        f,
        'The bottom layer is the oldest: ' + f[2] + '.',
        2,
      );
    },
    () => {
      const r = rnd(2, 5),
        t = rnd(3, 12);
      return NQ(
        'A rock layer grows ' +
          r +
          ' cm every 1000 years. How many cm thick after ' +
          t +
          ',000 years?',
        r * t,
        r + ' × ' + t + ' = ' + r * t + ' cm.',
      );
    },
    () => {
      const r = rnd(2, 5),
        t = rnd(3, 9);
      return NQ(
        'A rock layer grows ' +
          r +
          ' cm every 1000 years. It is now ' +
          r * t +
          ' cm thick. How many thousand years did that take?',
        t,
        r * t + ' ÷ ' + r + ' = ' + t + '.',
      );
    },
    () => {
      const m = pick(MOHS.slice(0, 9)),
        h = MOHS[MOHS.indexOf(m) + rnd(1, MOHS.length - 1 - MOHS.indexOf(m))];
      return MCQ(
        'Which mineral will scratch ' + m[0] + '?',
        h[0],
        MOHS.filter((x) => x[1] <= m[1]).map((x) => x[0]),
        h[0] + ' (' + h[1] + ') is harder than ' + m[0] + ' (' + m[1] + ').',
      );
    },
  ],
];
// Interior design
const WM = ['red', 'orange', 'yellow', 'gold', 'terracotta'],
  CO = ['blue', 'green', 'violet', 'teal', 'navy'],
  CP = [
    ['red', 'green'],
    ['blue', 'orange'],
    ['yellow', 'purple'],
  ],
  LL = [
    ['ceiling light', 'ambient'],
    ['desk lamp', 'task'],
    ['picture light', 'accent'],
    ['reading lamp', 'task'],
    ['corner floor lamp', 'ambient'],
    ['spotlight on a painting', 'accent'],
    ['kitchen counter light', 'task'],
  ],
  SC = [
    ['monochromatic', 'uses shades of one colour'],
    ['complementary', 'uses opposite colours on the wheel'],
    ['analogous', 'uses neighbouring colours'],
    ['triadic', 'uses three evenly spaced colours'],
  ];
GEN.design = [
  [
    () => {
      const w = Math.random() < 0.5,
        c = pick(w ? WM : CO);
      return MCQ(
        'Is “' + c + '” a warm or a cool colour?',
        w ? 'Warm' : 'Cool',
        ['Warm', 'Cool'],
        c + ' is ' + (w ? 'warm' : 'cool') + '.',
        1,
      );
    },
    () => {
      const p = pick(CP),
        f = Math.random() < 0.5,
        a = p[f ? 0 : 1],
        b = p[f ? 1 : 0];
      return MCQ(
        'Which colour is the complement of ' + a + '?',
        b,
        CP.flat(),
        a + ' and ' + b + ' sit opposite on the wheel.',
      );
    },
  ],
  [
    () => {
      const l = pick(LL);
      return MCQ(
        'A ' + l[0] + ' is mostly…',
        l[1] + ' light',
        ['ambient light', 'task light', 'accent light'],
        'A ' + l[0] + ' gives ' + l[1] + ' light.',
        2,
      );
    },
    () => {
      const s = pick(SC);
      return MCQ(
        'A ' + s[0] + ' scheme…',
        s[1],
        SC.map((x) => x[1]),
        'Right: ' + s[0] + ' ' + s[1] + '.',
      );
    },
    () => {
      const T = pick([50, 100, 200]),
        p = pick([60, 30, 10]);
      return NQ(
        'A room has ' +
          T +
          ' m² of coloured surface. In the 60-30-10 rule, how many m² is the ' +
          p +
          '% share?',
        (T * p) / 100,
        p + '% of ' + T + ' = ' + (T * p) / 100 + '.',
      );
    },
    () => {
      const w = rnd(2, 6),
        l = rnd(3, 9);
      return NQ(
        'A room is ' + w + ' m by ' + l + ' m. What is its floor area in m²?',
        w * l,
        w + ' × ' + l + ' = ' + w * l + '.',
      );
    },
  ],
  [
    () => {
      const w = rnd(2, 6),
        l = rnd(3, 8);
      return NQ(
        'Floor tiles are 50 cm × 50 cm. How many tiles cover a ' + w + ' m by ' + l + ' m floor?',
        w * l * 4,
        'Each m² needs 4 tiles: ' + w * l + ' × 4 = ' + w * l * 4 + '.',
      );
    },
    () => {
      const T = pick([50, 100, 200]),
        p = pick([60, 30, 10]);
      return NQ(
        'The ' +
          p +
          '% share of a 60-30-10 scheme covers ' +
          (T * p) / 100 +
          ' m². How many m² is the whole scheme?',
        T,
        (T * p) / 100 + ' ÷ ' + p + '% = ' + T + '.',
      );
    },
    () => {
      const s = pick(SC);
      return MCQ(
        'Which scheme ' + s[1] + '?',
        s[0],
        SC.map((x) => x[0]),
        'That is ' + s[0] + '.',
      );
    },
    () => {
      const l = pick(LL);
      return MCQ(
        'Which light type is a ' + l[0] + '?',
        l[1],
        ['ambient', 'task', 'accent'],
        'A ' + l[0] + ' is ' + l[1] + ' light.',
        2,
      );
    },
  ],
];
// Learning Studio: every round is built from the makers above, nothing fixed
shared.learnPlay = function (s, k) {
  const P = subjProg(s);
  P.tier = P.tier || {};
  P.tier[k] = P.tier[k] || { runs: 0, best: 0 };
  const g = GEN[s][k],
    q = [],
    seen = new Set();
  for (let t = 0; q.length < 5 && t < 80; t++) {
    const x = pick(g)(),
      key = x.q;
    if (!seen.has(key)) {
      seen.add(key);
      q.push({ ...x, id: q.length });
    }
  }
  shared.LQ = { s, li: k, tier: k, q, i: 0, first: 0, total: q.length, miss: new Set() };
  shared.learnAsk();
};
// ===== Japanese: generated Easy / Medium / Hard sessions =====
const jc = (id) => JP.cats.find((c) => c.id == id).units.flatMap((u) => u.items),
  JO = (prompt, ask, right, pool, o) => ({
    prompt,
    ask,
    right,
    opts: shuffle([right, ...shuffle([...new Set(pool)].filter((x) => x != right)).slice(0, 3)]),
    ...(o || {}),
  }),
  NUM = ['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう'],
  PEAT = [
    ['りんご', 'an apple'],
    ['たまご', 'an egg'],
    ['ごはん', 'rice'],
    ['さかな', 'fish'],
  ],
  PDRK = [
    ['みず', 'water'],
    ['おちゃ', 'tea'],
  ],
  PPL = [
    ['がっこう', 'べんきょうします', 'study at school'],
    ['うみ', 'あそびます', 'play at the sea'],
    ['としょかん', 'ほんをよみます', 'read a book at the library'],
    ['やま', 'あるきます', 'walk in the mountains'],
  ],
  PGO = [
    ['がっこう', 'school'],
    ['やま', 'the mountain'],
    ['うみ', 'the sea'],
    ['としょかん', 'the library'],
  ],
  PTP = [
    ['わたし', 'がくせいです', 'I am a student'],
    ['これ', 'ほんです', 'This is a book'],
    ['あれ', 'やまです', 'That is a mountain'],
  ];
const jrom = (x) => (romShown() && x.rom ? '\n' + x.rom : '');
export const JPG = [
  [
    () => {
      const k = [...jc('hira'), ...jc('kata')],
        i = pick(k);
      return JO(
        i.jp,
        'Which sound is this?',
        i.rom,
        k.map((x) => x.rom),
        { grid: 1, id: i.id },
      );
    },
    () => {
      const k = [...jc('hira'), ...jc('kata')],
        i = pick(k);
      return JO(
        i.rom,
        'Which character is this?',
        i.jp,
        k.filter((x) => x.id[0] == i.id[0]).map((x) => x.jp),
        { grid: 1, id: i.id },
      );
    },
    () => {
      const v = jc('vocab'),
        i = pick(v);
      return JO(
        i.jp + jrom(i),
        'What does it mean?',
        i.en,
        v.map((x) => x.en),
        { id: i.id },
      );
    },
  ],
  [
    () => {
      const v = jc('vocab'),
        i = pick(v);
      return JO(
        i.en,
        'How do you say it in Japanese?',
        i.jp,
        v.map((x) => x.jp),
        { id: i.id },
      );
    },
    () => {
      const h = jc('hira'),
        i = pick(h);
      return JO(
        i.jp,
        'Which is the katakana version?',
        kata(i.jp),
        h.map((x) => kata(x.jp)),
        { grid: 1, id: i.id },
      );
    },
    () => {
      const h = jc('hira'),
        i = pick(h);
      return JO(
        kata(i.jp),
        'Which is the hiragana version?',
        i.jp,
        h.map((x) => x.jp),
        { grid: 1, id: i.id },
      );
    },
    () => {
      const p = jc('phrase'),
        i = pick(p);
      return JO(
        i.jp + jrom(i),
        'What does it mean?',
        i.en,
        p.map((x) => x.en),
        { id: i.id },
      );
    },
    () => {
      const i = pick(jc('gram'));
      return JO(i.jp, 'Which particle fits?  (' + i.en + ')', i.a, i.o, { grid: 1, id: i.id });
    },
  ],
  [
    () => {
      const T = pick([0, 1, 2, 3, 4]),
        O = ['は', 'を', 'に', 'で'];
      let jp,
        en,
        a,
        o = O;
      if (T == 0) {
        const f = pick(PEAT);
        jp = f[0] + ' ___ たべます。';
        en = 'I eat ' + f[1] + '.';
        a = 'を';
      } else if (T == 1) {
        const f = pick(PDRK);
        jp = f[0] + ' ___ のみます。';
        en = 'I drink ' + f[1] + '.';
        a = 'を';
      } else if (T == 2) {
        const f = pick(PGO);
        jp = f[0] + ' ___ いきます。';
        en = 'I go to ' + f[1] + '.';
        a = 'に';
      } else if (T == 3) {
        const f = pick(PPL);
        jp = f[0] + ' ___ ' + f[1] + '。';
        en = 'I ' + f[2] + '.';
        a = 'で';
      } else {
        const f = pick(PTP);
        jp = f[0] + ' ___ ' + f[1] + '。';
        en = f[2] + '.';
        a = 'は';
      }
      return JO(jp, 'Which particle fits?  (' + en + ')', a, o, { grid: 1 });
    },
    () => {
      const a = rnd(1, 9),
        b = rnd(1, 10 - a);
      return JO(
        NUM[a - 1] + ' ＋ ' + NUM[b - 1] + ' ＝ ?',
        'Pick the answer in Japanese',
        NUM[a + b - 1],
        NUM,
      );
    },
    () => {
      const w = jc('vocab').filter((x) => /^[ぁ-ん]{2,}$/.test(x.jp)),
        i = pick(w),
        h = jc('hira').map((x) => x.jp),
        mut = () => {
          const p = rnd(0, i.jp.length - 1);
          return i.jp.slice(0, p) + pick(h) + i.jp.slice(p + 1);
        },
        d = [];
      for (let t = 0; d.length < 3 && t < 30; t++) {
        const m = mut();
        if (m != i.jp && !d.includes(m)) d.push(m);
      }
      return JO(i.en + '  (' + i.rom + ')', 'Which is spelled correctly?', i.jp, d, { id: i.id });
    },
    () => {
      const p = jc('phrase'),
        i = pick(p);
      return JO(
        i.en,
        'Which phrase says this?',
        i.jp,
        p.map((x) => x.jp),
        { id: i.id },
      );
    },
  ],
];
shared.JG = null;
function jpGen(lv) {
  const q = [],
    seen = new Set();
  for (let t = 0; q.length < 8 && t < 80; t++) {
    const x = pick(JPG[lv])(),
      key = x.prompt + x.ask;
    if (!seen.has(key) && x.opts.length > 1) {
      seen.add(key);
      q.push(x);
    }
  }
  shared.JG = { q, i: 0, right: 0, xp: 0, lv };
  jpGenAsk();
}
export function jpGenAsk() {
  const m = shared.JG.q[shared.JG.i],
    T = TIERS[shared.JG.lv];
  shared.jpPanel(
    T[2] + ' ' + T[1] + ' · ' + (shared.JG.i + 1) + '/' + shared.JG.q.length,
    (b) => {
      b.append(jbar(Math.round((shared.JG.i / shared.JG.q.length) * 100), 'jpbar'));
      b.append(
        shared.el('div', 'jq' + (m.prompt.length > 6 ? ' small' : ''), m.prompt),
        shared.el('div', 'jask', m.ask),
      );
      const g = shared.el('div', m.grid ? 'opts grid' : 'opts');
      m.opts.forEach((t) => {
        const bt = shared.el(
          'button',
          'jopt' + (/[ぁ-ヿ]/.test(t) && t.length < 3 ? ' kj' : ''),
          t,
        );
        bt.onclick = () => jpGenAns(m, t == m.right);
        g.append(bt);
      });
      b.append(g);
    },
    [['Quit', shared.japaneseHub]],
  );
}
function jpGenAns(m, ok) {
  const J = shared.S.jp,
    x = [5, 8, 12][shared.JG.lv];
  let note = '';
  J.total++;
  if (ok) {
    J.right++;
    shared.JG.right++;
    J.xp += x;
    shared.JG.xp += x;
    note = '+' + x + ' XP' + gainXp(x);
    if (m.id) J.box[m.id] = Math.min(3, jbox(m.id) + 1);
  } else if (m.id) J.box[m.id] = Math.max(0, jbox(m.id) - 1);
  shared.jpPanel(
    ok ? 'Correct! 正解' : 'Not quite…  もう一度',
    (b) => {
      const c = shared.el('div', 'flash');
      c.append(shared.el('div', 'fj' + (m.right.length > 4 ? ' small' : ''), m.right));
      b.append(c);
      if (!ok) b.append(shared.el('div', 'jwrong', 'Answer: ' + m.right));
      if (note) b.append(shared.el('div', 'sub', note));
    },
    [
      [
        shared.JG.i + 1 < shared.JG.q.length ? 'Next ▶' : 'Finish',
        () => {
          shared.JG.i++;
          shared.JG.i < shared.JG.q.length ? jpGenAsk() : jpGenEnd();
        },
        'go',
      ],
    ],
  );
}
function jpGenEnd() {
  const J = shared.S.jp;
  J.sessions++;
  let bonus = '';
  if (shared.JG.right >= shared.JG.q.length * 0.8) {
    J.xp += 10;
    shared.JG.xp += 10;
    bonus = '\nGreat session! +10 XP' + gainXp(10);
  }
  if (jpMastered() >= 10 && !bagCount('b_japan') && !shared.S.found.crane) {
    shared.S.found.crane = 1;
    shared.addItem('b_japan');
  }
  shared.jpPanel(
    'Session complete · 終わり',
    (b) => {
      b.append(shared.el('div', 'flash', ''));
      b.lastChild.append(
        shared.el('div', 'fj', 'よくできました'),
        shared.el('div', 'fe', 'Well done!'),
      );
      b.append(
        shared.el(
          'p',
          '',
          shared.JG.right +
            ' of ' +
            shared.JG.q.length +
            ' right\nJapanese XP earned: +' +
            shared.JG.xp +
            bonus,
        ),
      );
    },
    [
      ['New questions', () => shared.jpGen(shared.JG.lv), 'go'],
      ['Back', shared.japaneseHub],
      ['Close', shared.resume],
    ],
  );
}
