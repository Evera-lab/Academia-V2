// JLPT Hall: N5-N1 practice, mini mock tests, mistake review and word lists.
// Levels are approximate (there is no official JLPT word list). Add content in src/data/jlpt/.
import { shared } from '../core/shared.js';
import { shuffle, gainXp } from '../characters/affectionAndTalk.js';
import { keep } from '../core/saveAndStart.js';
import n5 from '../data/jlpt/n5.js';
import n4 from '../data/jlpt/n4.js';
import n3 from '../data/jlpt/n3.js';
import n2 from '../data/jlpt/n2.js';
import n1 from '../data/jlpt/n1.js';

shared.jlptHall = hall;

const DATA = { N5: n5, N4: n4, N3: n3, N2: n2, N1: n1 };
export const SECTIONS = {
  read: 'Kanji reading 漢字読み',
  write: 'Kanji writing 表記',
  vocab: 'Vocabulary 語彙',
  grammar: 'Grammar 文法',
  order: 'Sentence order 並べ替え',
  reading: 'Reading 読解',
  listening: 'Listening 聴解',
};
// Older N5/N4 sets (with endless generators) that are mixed into the new sections.
const OLD = { grammar: 'Grammar ぶんぽう', reading: 'Reading どっかい', listening: 'Listening ちょうかい' };
// Mini mock: [name, {section: number of questions}, minutes]
const MOCK = [
  ['Vocabulary', { read: 6, write: 4, vocab: 5 }, 8],
  ['Grammar', { grammar: 10, order: 4 }, 10],
  ['Reading', { reading: 5 }, 10],
  ['Listening', { listening: 8 }, 8],
];

const el = (tag, cls, text) => shared.el(tag, cls, text);
const lines = (s) => s.trim().split('\n');
const parsed = {};
function level(lv) {
  if (parsed[lv]) return parsed[lv];
  const d = DATA[lv];
  return (parsed[lv] = {
    words: d.w.split('|').map((x) => {
      const [w, r, m] = x.split(' ');
      return { w, r, m: m.replace(/_/g, ' ') };
    }),
    points: (() => {
      const p = d.g.split('|');
      return p.filter((_, i) => i % 2 == 0).map((g, i) => ({ g, m: p[i * 2 + 1] }));
    })(),
    cloze: lines(d.c).map((x) => x.split('|')),
    reading: lines(d.r).map((x) => x.split('|')),
    order: d.o.split('|').map((x) => x.split('/')),
  });
}

// Three wrong answers, preferring the ones that look most like the right one.
function near(all, right, score) {
  const rest = [...new Set(all)].filter((x) => x !== right);
  return shuffle(rest)
    .sort((a, b) => score(b, right) - score(a, right))
    .slice(0, 8)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
}
const alike = (a, b) =>
  [...new Set(a)].filter((c) => b.includes(c)).length * 2 +
  (a.at(-1) === b.at(-1) ? 3 : 0) -
  Math.abs(a.length - b.length);
const any = () => 0;

const make = (lv, sec, q, a, wrong, e = '', extra = {}) => ({
  key: lv + '|' + sec + '|' + q + '|' + (extra.ctx || '') + '|' + a,
  lv,
  sec,
  q,
  a,
  opts: shuffle([a, ...wrong]),
  e,
  ...extra,
});

// Every question the section can produce for a level.
function pool(lv, sec) {
  const L = level(lv),
    W = L.words,
    info = (x) => x.w + ' (' + x.r + ') = ' + x.m;
  if (sec == 'read')
    return W.map((x) =>
      make(lv, sec, '「' + x.w + '」の読み方は？', x.r, near(W.map((y) => y.r), x.r, alike), info(x)),
    );
  if (sec == 'write')
    return W.map((x) =>
      make(lv, sec, '「' + x.r + '」はどう書きますか。（' + x.m + '）', x.w, near(W.map((y) => y.w), x.w, alike), info(x)),
    );
  if (sec == 'vocab')
    return W.flatMap((x) => [
      make(lv, sec, 'What does 「' + x.w + '」 mean?', x.m, near(W.map((y) => y.m), x.m, any), info(x)),
      make(lv, sec, 'Which word means “' + x.m + '”?', x.w, near(W.map((y) => y.w), x.w, any), info(x)),
    ]);
  if (sec == 'grammar')
    return [
      ...L.cloze.map(([q, a, b, c, d, e]) => make(lv, sec, q, a, [b, c, d], e)),
      ...L.points.map((p) =>
        make(lv, sec, 'What does 「' + p.g + '」 express?', p.m, near(L.points.map((y) => y.m), p.m, any), p.g + ' = ' + p.m),
      ),
    ];
  if (sec == 'order')
    return L.order.map((c) =>
      make(lv, sec, 'Put the pieces in order. Which one comes 3rd?\n' + shuffle(c).join('　/　'), c[2], c.filter((_, i) => i != 2), c.join('') + '。', {
        // The pieces are reshuffled each time, so the key uses the sentence.
        key: lv + '|order|' + c.join(''),
      }),
    );
  if (sec == 'reading')
    return L.reading.map((row) => {
      const [ctx, ...p] = row.join('|').split('~').flatMap((x, i) => (i ? x.split('|') : [x]));
      return make(lv, sec, p[0], p[1], p.slice(2, 5), '', { ctx });
    });
  if (sec == 'listening')
    return W.map((x) =>
      make(lv, sec, 'Listen. What does the word mean?', x.m, near(W.map((y) => y.m), x.m, any), info(x), {
        ctx: x.r,
        listen: true,
      }),
    );
  return [];
}

// Unseen questions first, so repeat rounds feel new.
function draw(lv, sec, n) {
  const P = prog(),
    seen = new Set(P.seen),
    all = shuffle(pool(lv, sec)).sort((a, b) => seen.has(a.key) - seen.has(b.key));
  let out = all.slice(0, n);
  const old = lv == 'N5' || lv == 'N4' ? OLD[sec] : null;
  if (old && shared.examQs) {
    const extra = shared.examQs(lv.toLowerCase(), old).map((x) =>
      make(lv, sec, x.q, x.a, x.opts.filter((o) => o != x.a), x.e, { ctx: x.ctx, listen: x.listen }),
    );
    out = shuffle([...out.slice(0, Math.ceil(n / 2)), ...extra.slice(0, Math.floor(n / 2))]);
    if (out.length < n) out = [...out, ...all.filter((x) => !out.includes(x))].slice(0, n);
  }
  P.seen = [...P.seen, ...out.map((x) => x.key)].slice(-1500);
  return out;
}

export { draw, level };

function prog() {
  const P = (shared.S.jlpt = shared.S.jlpt || {});
  P.lv = P.lv || 'N5';
  P.seen = P.seen || [];
  P.miss = P.miss || {};
  P.stat = P.stat || {};
  P.best = P.best || {};
  return P;
}

function record(x, ok) {
  const P = prog(),
    s = (P.stat[x.lv + x.sec] = P.stat[x.lv + x.sec] || [0, 0]);
  s[1]++;
  if (ok) {
    s[0]++;
    delete P.miss[x.key];
    gainXp(4);
    shared.S.jp.xp += 4;
    shared.S.jp.right++;
  } else {
    P.miss[x.key] = x;
    const keys = Object.keys(P.miss);
    if (keys.length > 200) delete P.miss[keys[0]];
  }
  shared.S.jp.total++;
  shared.gm?.learn(x, ok);
  keep();
}

function say(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
}

let timer;
const stopTimer = () => clearInterval(timer);
const panel = (title, build, btns) => {
  stopTimer();
  shared.jpPanel(title, build, btns);
  shared.$('box').classList.add('jlpt');
};
const close = () => {
  stopTimer();
  shared.resume();
};

const missed = (lv) => Object.values(prog().miss).filter((x) => x.lv == lv);
const pct = (s) => (s && s[1] ? Math.round((100 * s[0]) / s[1]) + '%' : '–');

// Seal character and short English name for each section card.
const SEAL = { 読: 'book', 書: 'pencil', 語: 'books', 文: 'scroll', 並: 'chart', 解: 'book', 聴: 'bell', 試: 'calendar', 混: 'gift', 道: 'house' };
const RANK = { N5: '入門', N4: '初級', N3: '中級', N2: '上級', N1: '達人' };

function card(cls, seal, name, sub, go) {
  const t = el('button', cls);
  const mark = SEAL[seal]
    ? Object.assign(el('img', 'jseal'), { src: globalThis.ICONS?.[SEAL[seal]] || 'assets/ui/tea/' + SEAL[seal] + '.png', alt: '' })
    : el('span', 'jseal', seal);
  t.append(mark, el('span', 'jname', name), el('span', 'jen', sub));
  t.onclick = go;
  return t;
}

function hall() {
  const P = prog(),
    lv = P.lv,
    wrong = missed(lv);
  panel(
    'JLPT Hall · ' + lv,
    (b) => {
      // Level cards: the chosen one lights up. The count is sections tried out of all.
      const tabs = el('div', 'jlv');
      Object.keys(DATA).forEach((k) => {
        const done = Object.keys(SECTIONS).filter((s) => P.stat[k + s]).length;
        const t = card('jpath', k, RANK[k], done + '/' + Object.keys(SECTIONS).length, () => {
          P.lv = k;
          keep();
          hall();
        });
        t.setAttribute('aria-pressed', k == lv);
        tabs.append(t);
      });
      b.append(tabs);
      b.append(card('jtile', '道', '学習の道', 'Daily challenge, games, streak', () => shared.gm.dash()));
      b.append(el('div', 'jstats', P.best[lv] != null ? 'Best mini mock: ' + P.best[lv] + '%' : 'No mini mock taken yet'));

      const main = el('div', 'jduo');
      const mixed = () => {
        const n = { read: 3, write: 3, vocab: 4, grammar: 5, order: 2, reading: 1, listening: 2 };
        practice(lv, shuffle(Object.keys(n).flatMap((s) => draw(lv, s, n[s]))), 'Mixed', mixed);
      };
      main.append(
        card('jtile', '試', '模擬試験', 'Mini mock, timed', () => startMock(lv)),
        card('jtile', '混', '総合練習', 'Mixed, 20 questions', mixed),
      );
      b.append(main);

      b.append(el('p', 'sub', 'Practise one section'));
      const grid = el('div', 'jsecs');
      Object.entries(SECTIONS).forEach(([k, name]) => {
        const [en, jp] = [name.slice(0, name.lastIndexOf(' ')), name.slice(name.lastIndexOf(' ') + 1)];
        const go = () => practice(lv, draw(lv, k, 10), name, go);
        grid.append(card('jtile round', { read: '読', write: '書', vocab: '語', grammar: '文', order: '並', reading: '解', listening: '聴' }[k], jp, en + ' · ' + pct(P.stat[lv + k]), go));
      });
      b.append(grid);
    },
    [
      ...(wrong.length ? [['Review my mistakes (' + wrong.length + ')', () => review(lv)]] : []),
      ['Word and grammar list', () => list(lv)],
      ['Back', shared.japaneseHub],
      ['Close', close],
    ],
  );
}

function review(lv) {
  const qs = shuffle(missed(lv))
    .slice(0, 20)
    .map((x) => ({ ...x, opts: shuffle(x.opts) }));
  if (!qs.length) return hall();
  practice(lv, qs, 'My mistakes', () => review(lv));
}

function list(lv) {
  const L = level(lv);
  panel(
    lv + ' · Word and grammar list',
    (b) => {
      const add = (head, sub) => {
        const c = el('div', 'jcard jrow');
        c.append(el('div', 'cn', head), el('div', 'sub', sub));
        c.onclick = () => say(head.split('　')[0]);
        b.append(c);
      };
      b.append(el('p', 'sub', 'Tap a row to hear it.'));
      L.words.forEach((x) => add(x.w + '　' + x.r, x.m));
      b.append(el('p', 'sub', 'Grammar patterns'));
      L.points.forEach((p) => add(p.g, p.m));
    },
    [['Back', hall]],
  );
}

// Draws one question. picked == null means unanswered.
function body(m, x, picked, reveal, choose) {
  if (x.listen) {
    const play = el('button', 'spk', '🔊 Play');
    play.onclick = () => say(x.ctx);
    m.append(play);
    // For devices without a Japanese voice.
    const text = el('div', 'exctx', x.ctx);
    text.hidden = !reveal;
    if (!reveal) {
      const show = el('button', 'spk', 'No sound? Show text');
      show.onclick = () => ((text.hidden = false), show.remove());
      m.append(show);
    }
    m.append(text);
  } else if (x.ctx) m.append(el('div', 'exctx', x.ctx));
  m.append(el('div', 'jq small jlq', x.q));
  const opts = el('div', 'opts');
  x.opts.forEach((o) => {
    const mark = reveal ? (o == x.a ? '✓ ' : o == picked ? '✗ ' : '') : '';
    const t = el('button', 'jopt' + (!reveal && o == picked ? ' go' : ''), mark + o);
    t.disabled = reveal;
    t.onclick = () => choose(o);
    opts.append(t);
  });
  m.append(opts);
}

function practice(lv, qs, title, again) {
  let i = 0,
    right = 0;
  const ask = (picked) => {
    const x = qs[i],
      done = picked != null;
    panel(
      lv + ' ' + title + ' · ' + (i + 1) + '/' + qs.length,
      (m) => {
        body(m, x, picked, done, (o) => {
          if (o == x.a) right++;
          record(x, o == x.a);
          ask(o);
        });
        if (done) m.append(el('div', 'exctx', (picked == x.a ? 'Correct. ' : 'Answer: ' + x.a + '. ') + (x.e || '')));
      },
      done
        ? [[i + 1 < qs.length ? 'Next' : 'See score', () => (++i < qs.length ? ask() : score()), 'go']]
        : [['Quit', hall]],
    );
  };
  const score = () => {
    shared.S.jp.sessions++;
    shared.gm?.exercise(right, qs.length);
    keep();
    panel('Score', (m) => m.append(el('div', 'jq small', right + ' of ' + qs.length + ' correct')), [
      ['Next round', again, 'go'],
      ['Back to JLPT Hall', hall],
    ]);
  };
  ask();
}

function startMock(lv) {
  const parts = MOCK.map(([name, mix, min]) => ({
    name,
    min,
    qs: Object.entries(mix).flatMap(([s, n]) => draw(lv, s, n)),
    ans: [],
  }));
  const total = parts.reduce((n, p) => n + p.qs.length, 0),
    mins = parts.reduce((n, p) => n + p.min, 0);
  panel(
    lv + ' mini mock',
    (b) => {
      b.append(el('p', '', total + ' questions, about ' + mins + ' minutes. Each part has its own timer, and there is no feedback until the end.'));
      parts.forEach((p) => b.append(el('p', 'sub', p.name + ': ' + p.qs.length + ' questions, ' + p.min + ' min')));
      b.append(el('p', 'sub', 'This is shorter than the real exam and its score is a simple percentage, not an official JLPT score.'));
    },
    [
      ['Start', () => part(0), 'go'],
      ['Back', hall],
    ],
  );

  function part(n) {
    const p = parts[n],
      end = Date.now() + p.min * 60000;
    let i = 0;
    const next = () => (n + 1 < parts.length ? between(n + 1) : finish());
    const left = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      return '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    };
    const ask = () => {
      const x = p.qs[i];
      let clock;
      panel(
        p.name + ' · ' + (i + 1) + '/' + p.qs.length,
        (m) => {
          clock = el('div', 'jstats', left());
          m.append(clock);
          body(m, x, p.ans[i], false, (o) => {
            p.ans[i] = o;
            ask();
          });
        },
        [
          ...(i > 0 ? [['Previous', () => (i--, ask())]] : []),
          [i + 1 < p.qs.length ? 'Next' : 'Finish this part', () => (++i < p.qs.length ? ask() : next()), 'go'],
          ['Quit test', hall],
        ],
      );
      timer = setInterval(() => {
        // The panel was closed or replaced: abandon the test quietly.
        if (!clock.isConnected || shared.$('modal').hidden) return stopTimer();
        clock.textContent = left();
        if (Date.now() >= end) next();
      }, 500);
    };
    ask();
  }

  function between(n) {
    panel('Next part: ' + parts[n].name, (b) => b.append(el('p', '', parts[n].qs.length + ' questions, ' + parts[n].min + ' minutes.')), [
      ['Start', () => part(n), 'go'],
      ['Quit test', hall],
    ]);
  }

  function finish() {
    let right = 0;
    const wrong = [];
    const rows = parts.map((p) => {
      let ok = 0;
      p.qs.forEach((x, i) => {
        const good = p.ans[i] === x.a;
        if (good) ok++;
        else wrong.push([x, p.ans[i]]);
        record(x, good);
      });
      right += ok;
      return p.name + ': ' + ok + ' / ' + p.qs.length;
    });
    const score = Math.round((100 * right) / total),
      P = prog();
    P.best[lv] = Math.max(P.best[lv] || 0, score);
    shared.gm?.exercise(right, total);
    shared.S.jp.sessions++;
    keep();
    panel(
      lv + ' result: ' + score + '%',
      (b) => {
        rows.forEach((r) => b.append(el('p', '', r)));
        if (wrong.length) b.append(el('p', 'sub', 'What to review'));
        wrong.forEach(([x, picked]) => {
          const c = el('div', 'exctx');
          c.textContent = (x.ctx ? x.ctx + '\n' : '') + x.q + '\nYou: ' + (picked ?? 'no answer') + '\nAnswer: ' + x.a + (x.e ? '\n' + x.e : '');
          c.style.whiteSpace = 'pre-line';
          b.append(c);
        });
      },
      [
        ['Another mock', () => startMock(lv), 'go'],
        ['Back to JLPT Hall', hall],
      ],
    );
  }
}
