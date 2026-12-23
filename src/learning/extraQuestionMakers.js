import { shared } from '../core/shared.js';
import { GEN, rnd, NQ, pick, BANK, parseQ } from './difficultyLevels.js';
import { subjProg } from './learningStudio.js';
import { SUBJ } from '../data/courseContent.js';
import { shuffle } from '../characters/affectionAndTalk.js';

// ===== Fresh questions every round: more makers + no repeats across rounds =====
{
  const A = (s, k, ...f) => GEN[s][k].push(...f);
  A(
    'math',
    0,
    () => {
      const b = rnd(2, 9),
        q = rnd(2, 12);
      return NQ(b * q + ' ÷ ' + b + ' = ?', q, b * q + ' ÷ ' + b + ' = ' + q + '.');
    },
    () => {
      const a = rnd(10, 60),
        b = rnd(a + 5, 99);
      return NQ('? + ' + a + ' = ' + b, b - a, b + ' − ' + a + ' = ' + (b - a) + '.');
    },
    () => {
      const n = rnd(6, 45);
      return NQ('What is double ' + n + '?', 2 * n, n + ' × 2 = ' + 2 * n + '.');
    },
    () => {
      const h = rnd(2, 6),
        m = pick([15, 30, 45]);
      return NQ(
        'How many minutes are in ' + h + ' hours and ' + m + ' minutes?',
        h * 60 + m,
        h + ' × 60 + ' + m + ' = ' + (h * 60 + m) + '.',
      );
    },
  );
  A(
    'math',
    1,
    () => {
      const p = pick([10, 20, 25, 50]),
        T = pick([40, 60, 80, 120, 200]);
      return NQ(
        'What is ' + p + '% of ' + T + '?',
        (T * p) / 100,
        p + '% of ' + T + ' = ' + (T * p) / 100 + '.',
      );
    },
    () => {
      const s = rnd(3, 15);
      return NQ(
        'A square has sides of ' + s + ' cm. What is its area in cm²?',
        s * s,
        s + ' × ' + s + ' = ' + s * s + '.',
      );
    },
    () => {
      const d = pick([2, 3, 4, 5, 8]),
        n = rnd(1, d - 1),
        k = rnd(2, 9);
      return NQ(
        'A box holds ' + d * k + ' sweets. ' + n + '/' + d + ' are eaten. How many are eaten?',
        n * k,
        d * k + ' ÷ ' + d + ' = ' + k + '; ' + k + ' × ' + n + ' = ' + n * k + '.',
      );
    },
    () => {
      const a = rnd(2, 9),
        b = rnd(2, 9),
        c = rnd(2, 9);
      return NQ(
        a + ' × ' + b + ' + ' + c + ' = ?',
        a * b + c,
        'Multiply first: ' + a * b + ', then add ' + c + ' = ' + (a * b + c) + '.',
      );
    },
  );
  A(
    'math',
    2,
    () => {
      const b = rnd(2, 10) * 2,
        h = rnd(3, 12);
      return NQ(
        'A triangle has base ' + b + ' cm and height ' + h + ' cm. What is its area in cm²?',
        (b * h) / 2,
        b + ' × ' + h + ' ÷ 2 = ' + (b * h) / 2 + '.',
      );
    },
    () => {
      const v = pick([30, 40, 50, 60, 80]),
        t = rnd(2, 6);
      return NQ(
        'A car drives at ' + v + ' km/h for ' + t + ' hours. How far does it go in km?',
        v * t,
        v + ' × ' + t + ' = ' + v * t + '.',
      );
    },
    () => {
      const x = rnd(2, 12),
        a = rnd(2, 6),
        b = rnd(1, 15);
      return NQ(
        'Solve for x:  ' + a + 'x + ' + b + ' = ' + (a * x + b),
        x,
        '(' + (a * x + b) + ' − ' + b + ') ÷ ' + a + ' = ' + x + '.',
      );
    },
    () => {
      const P = pick([20, 40, 60, 80, 100, 200]),
        p = pick([10, 25, 50]);
      return NQ(
        'A $' + P + ' item goes up in price by ' + p + '%. What is the new price in dollars?',
        P + (P * p) / 100,
        P + ' + ' + (P * p) / 100 + ' = ' + (P + (P * p) / 100) + '.',
      );
    },
    () => {
      const a = rnd(2, 6),
        b = rnd(2, 6),
        c = rnd(2, 6);
      return NQ(
        'A box is ' + a + ' cm × ' + b + ' cm × ' + c + ' cm. What is its volume in cm³?',
        a * b * c,
        a + ' × ' + b + ' × ' + c + ' = ' + a * b * c + '.',
      );
    },
  );
  A(
    'arch',
    1,
    () => {
      const r = pick([15, 20, 25]),
        n = rnd(8, 16);
      return NQ(
        'A staircase rises ' +
          r * n +
          ' cm in total and each step rises ' +
          r +
          ' cm. How many steps?',
        n,
        r * n + ' ÷ ' + r + ' = ' + n + '.',
      );
    },
    () => {
      const w = rnd(3, 9),
        h = rnd(2, 4),
        a = rnd(1, 2),
        b = rnd(1, 2);
      return NQ(
        'A wall is ' +
          w +
          ' m × ' +
          h +
          ' m with a ' +
          a +
          ' m × ' +
          b +
          ' m window. How many m² of wall remain?',
        w * h - a * b,
        w * h + ' − ' + a * b + ' = ' + (w * h - a * b) + '.',
      );
    },
  );
  A(
    'arch',
    2,
    () => {
      const w = rnd(2, 6),
        l = rnd(3, 8),
        c = pick([4, 5, 8, 10]);
      return NQ(
        'Floor tiles cost $' +
          c +
          ' per m². How much for a ' +
          w +
          ' m by ' +
          l +
          ' m floor, in dollars?',
        w * l * c,
        w + ' × ' + l + ' = ' + w * l + ' m²; × ' + c + ' = ' + w * l * c + '.',
      );
    },
    () => {
      const s = pick([20, 50, 100]),
        m = rnd(2, 6);
      return NQ(
        'A wall is ' + m + ' m long in real life. How many cm long is it on a 1 : ' + s + ' plan?',
        (m * 100) / s,
        m * 100 + ' cm ÷ ' + s + ' = ' + (m * 100) / s + ' cm.',
      );
    },
  );
  shared.learnPlay = function (s, k) {
    const P = subjProg(s);
    P.tier = P.tier || {};
    const T = (P.tier[k] = P.tier[k] || { runs: 0, best: 0 });
    T.seen = T.seen || {};
    T.recent = T.recent || [];
    const g = GEN[s][k],
      pool = [
        ...(SUBJ[s].lessons[k] ? SUBJ[s].lessons[k].qs : []),
        ...(typeof BANK != 'undefined' && BANK[s] && BANK[s][k] ? BANK[s][k] : []).map(parseQ),
      ],
      want = g.length ? Math.min(pool.length, 2) : Math.min(pool.length, 5);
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
        }),
      keys = new Set(items.map((x) => x.q)),
      rec = new Set(T.recent),
      mk = [];
    for (let t = 0; g.length && items.length < 5 && t < 300; t++) {
      if (!mk.length) mk.push(...shuffle(g));
      const x = mk.pop()();
      if (keys.has(x.q) || (rec.has(x.q) && t < 200)) continue;
      keys.add(x.q);
      items.push(x);
    }
    T.recent = [...T.recent, ...items.map((x) => x.q)].slice(-80);
    const q = shuffle(items).map((x, i) => ({ ...x, id: i }));
    shared.LQ = { s, li: k, tier: k, q, i: 0, first: 0, total: q.length, miss: new Set() };
    shared.learnAsk();
  };
}
