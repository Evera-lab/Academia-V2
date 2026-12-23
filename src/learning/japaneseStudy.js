import { shared } from '../core/shared.js';
import { JP, JP_RANKS } from '../data/japaneseCourse.js';
import { gainXp, shuffle } from '../characters/affectionAndTalk.js';

shared.jpPanel = jpPanel;
shared.japaneseHub = japaneseHub;
shared.jpEnd = jpEnd;

// Japanese study mode: hub, flashcards, quizzes and daily review. Earns player XP.
const JPIDX = {};
JP.cats.forEach((c) =>
  c.units.forEach((u) => u.items.forEach((it) => (JPIDX[it.id] = { cat: c, unit: u, item: it }))),
);
const jpAll = () => Object.values(JPIDX);
export const jbox = (id) => shared.S.jp.box[id] || 0;
export const jpMastered = () => jpAll().filter((e) => jbox(e.item.id) >= 3).length;
const unitStat = (u) => {
  const n = u.items.length,
    pts = u.items.reduce((s, i) => s + Math.min(3, jbox(i.id)), 0);
  return {
    m: u.items.filter((i) => jbox(i.id) >= 3).length,
    n,
    pct: Math.round((pts / (3 * n)) * 100),
  };
};
const catStat = (c) => {
  const s = c.units.map(unitStat);
  const m = s.reduce((a, x) => a + x.m, 0),
    n = s.reduce((a, x) => a + x.n, 0);
  return {
    m,
    n,
    pct: Math.round(
      (c.units.reduce((a, u) => a + u.items.reduce((p, i) => p + Math.min(3, jbox(i.id)), 0), 0) /
        (3 * n)) *
        100,
    ),
  };
};
export const jpRank = () => {
  const m = jpMastered();
  let k = 0;
  JP_RANKS.forEach((r, i) => {
    if (m >= r[0]) k = i;
  });
  return { i: k, r: JP_RANKS[k], next: JP_RANKS[k + 1] };
};
const jpSpeak = (t) => {
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP';
    u.rate = 0.8;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
};
const spoken = (it) => (it.a ? it.jp.replace('___', it.a) : it.jp.replace('〜', ''));
export const romShown = () => shared.S.jp.romaji;

function jpPanel(title, build, btns) {
  shared.run = false;
  shared.keys = {};
  const b = shared.$('box');
  b.innerHTML = '';
  b.className = 'jp';
  const h = shared.el('h2', '', title);
  b.append(h);
  build(b);
  for (const [t, f, c] of btns) {
    const e = shared.el('button', c || '', t);
    e.onclick = f;
    b.append(e);
  }
  shared.$('modal').hidden = false;
  b.scrollTop = 0;
}
export const jbar = (p, cls) => shared.meter(p, cls || 'jpbar');
function tile(it) {
  const t = shared.el('div', 'tile b' + Math.min(3, jbox(it.id)));
  t.append(shared.el('div', 'tj', it.a ? '＿ ' + it.a : it.jp));
  if (it.rom && !it.a && it.jp.length < 4) t.append(shared.el('div', 'tr', it.rom));
  else if (it.en) t.append(shared.el('div', 'tr', it.en));
  return t;
}

function japaneseHub() {
  const r = jpRank(),
    m = jpMastered(),
    tot = jpAll().length,
    J = shared.S.jp,
    acc = J.total ? Math.round((J.right / J.total) * 100) : 0;
  shared.jpPanel(
    '日本語 · Japanese',
    (b) => {
      const top = shared.el('div', 'jtop');
      top.append(shared.el('div', 'kanji', r.r[1]));
      const d = shared.el('div');
      d.append(
        shared.el(
          'div',
          'rank',
          r.r[2] +
            (r.next
              ? '  →  next: ' + r.next[2] + ' at ' + r.next[0] + ' mastered'
              : '  (max rank!)'),
        ),
        jbar(r.next ? Math.round(((m - r.r[0]) / (r.next[0] - r.r[0])) * 100) : 100, 'jpbar'),
        shared.el('div', 'sub', m + ' of ' + tot + ' items mastered'),
      );
      top.append(d);
      b.append(top);
      b.append(
        shared.el(
          'div',
          'jstats',
          'Sessions ' + J.sessions + '  ·  Accuracy ' + acc + '%  ·  Japanese XP ' + J.xp,
        ),
      );
      JP.cats.forEach((c) => {
        const s = catStat(c),
          card = shared.el('div', 'jcard'),
          l = shared.el('div', 'jl'),
          x = shared.el('div', 'jx');
        l.append(shared.el('div', 'cj', c.jp));
        x.append(
          shared.el('div', 'cn', c.name + '  ' + s.m + '/' + s.n),
          shared.el('div', 'sub', c.blurb),
          jbar(s.pct),
        );
        card.append(l, x);
        card.onclick = () => jpCat(c);
        b.append(card);
      });
    },
    [
      ['🌱 Easy · new questions', () => shared.jpGen(0), 'go'],
      ['🔥 Medium · new questions', () => shared.jpGen(1), 'go'],
      ['💎 Hard · new questions', () => shared.jpGen(2), 'go'],
      ['Daily review', jpReview],
      [
        'Romaji: ' + (J.romaji ? 'ON' : 'OFF'),
        () => {
          J.romaji = !J.romaji;
          shared.japaneseHub();
        },
      ],
      ['Close', shared.resume],
    ],
  );
}

function jpCat(c) {
  shared.jpPanel(
    c.jp + ' · ' + c.name,
    (b) => {
      b.append(shared.el('p', 'sub', c.blurb + ' Pick a lesson.'));
      c.units.forEach((u) => {
        const s = unitStat(u),
          card = shared.el('div', 'jcard'),
          l = shared.el('div', 'jl'),
          x = shared.el('div', 'jx');
        l.append(shared.el('div', 'cj', u.jp));
        x.append(shared.el('div', 'cn', u.name + '  ' + s.m + '/' + s.n), jbar(s.pct));
        card.append(l, x);
        card.onclick = () => jpUnit(c, u);
        b.append(card);
      });
    },
    [
      ['Back', shared.japaneseHub],
      ['Close', shared.resume],
    ],
  );
}

function jpUnit(c, u) {
  const s = unitStat(u);
  shared.jpPanel(
    u.jp + ' · ' + u.name,
    (b) => {
      b.append(
        shared.el(
          'div',
          'sub',
          s.m + ' of ' + s.n + ' mastered · tiles turn green as you master them',
        ),
      );
      const g = shared.el('div', 'tiles');
      u.items.forEach((i) => g.append(tile(i)));
      b.append(g);
    },
    [
      ['Learn (flashcards)', () => jpLearn(c, u, 0)],
      [
        'Quiz  (+XP)',
        () =>
          jpQuiz(
            u.items.map((i) => ({ cat: c, unit: u, item: i })),
            { title: u.name, back: () => jpUnit(c, u) },
          ),
        'go',
      ],
      ['Back', () => jpCat(c)],
      ['Close', shared.resume],
    ],
  );
}

function jpLearn(c, u, i) {
  const it = u.items[i];
  let note = '';
  if (!shared.S.jp.seen[it.id]) {
    shared.S.jp.seen[it.id] = 1;
    note = gainXp(1);
    shared.S.jp.xp += 1;
  }
  shared.jpPanel(
    u.name + ' · ' + (i + 1) + '/' + u.items.length,
    (b) => {
      const card = shared.el('div', 'flash');
      card.append(shared.el('div', 'fj' + (it.jp.length > 4 ? ' small' : ''), it.jp));
      if (romShown() || c.kind == 'kana') card.append(shared.el('div', 'fr', it.rom));
      if (it.en) card.append(shared.el('div', 'fe', it.en));
      if (c.kind == 'kana') card.append(shared.el('div', 'fe', 'Sounds like: “' + it.rom + '”'));
      b.append(card);
      const sp = shared.el('button', 'spk', '🔊 Listen');
      sp.onclick = () => jpSpeak(spoken(it));
      b.append(sp);
      if (note) b.append(shared.el('div', 'sub', '+1 XP for a new card' + note));
    },
    [
      [
        i < u.items.length - 1 ? 'Next ▶' : 'Finish → Quiz',
        i < u.items.length - 1
          ? () => jpLearn(c, u, i + 1)
          : () =>
              jpQuiz(
                u.items.map((x) => ({ cat: c, unit: u, item: x })),
                { title: u.name, back: () => jpUnit(c, u) },
              ),
        'go',
      ],
      ...(i ? [['◀ Previous', () => jpLearn(c, u, i - 1)]] : []),
      ['Back to lesson', () => jpUnit(c, u)],
    ],
  );
}

// ---- quiz -------------------------------------------------------------
shared.JQ = null;
function jpReview() {
  const seen = jpAll().filter((e) => shared.S.jp.seen[e.item.id] || jbox(e.item.id) > 0);
  if (!seen.length)
    return shared.jpPanel(
      'Daily review',
      (b) =>
        b.append(
          shared.el(
            'p',
            '',
            'Nothing to review yet. Open a lesson, learn a few cards, then come back!',
          ),
        ),
      [
        ['Back', shared.japaneseHub],
        ['Close', shared.resume],
      ],
    );
  const pick = seen
    .sort((a, b) => jbox(a.item.id) - jbox(b.item.id) || Math.random() - 0.5)
    .slice(0, 20);
  jpQuiz(pick, { title: 'Daily review', back: shared.japaneseHub });
}

function jpQuiz(entries, o) {
  const list = shuffle(entries)
    .sort((a, b) => jbox(a.item.id) - jbox(b.item.id) + (Math.random() - 0.5) * 1.5)
    .slice(0, 20);
  o.pool = o.pool || entries;
  shared.JQ = { q: list, i: 0, n: list.length, right: 0, xp: 0, mast: 0, o, retry: new Set() };
  jpAsk();
}

function jpMake(e) {
  const { cat, unit, item } = e,
    pool = unit.items.concat(cat.units.flatMap((u) => u.items));
  const show = (x) => (cat.kind == 'word' && romShown() ? x.jp + '  (' + x.rom + ')' : x.jp);
  const fwd = Math.random() < 0.5;
  let prompt, ask, right, txt;
  if (cat.kind == 'fill') {
    prompt = item.jp;
    ask = item.en;
    right = item.a;
    txt = (x) => x;
    const opts = item.o;
    return {
      prompt,
      ask: 'Which particle fits?  (' + ask + ')',
      right,
      opts: shuffle(opts),
      big: false,
      grid: true,
    };
  }
  if (cat.kind == 'kana') {
    if (fwd) {
      prompt = item.jp;
      ask = 'Which sound is this?';
      right = item.rom;
      txt = (x) => x.rom;
    } else {
      prompt = item.rom;
      ask = 'Which character is this?';
      right = item.jp;
      txt = (x) => x.jp;
    }
  } else {
    if (fwd) {
      prompt = item.jp + (romShown() ? '\n' + item.rom : '');
      ask = 'What does it mean?';
      right = item.en;
      txt = (x) => x.en;
    } else {
      prompt = item.en;
      ask = 'How do you say it in Japanese?';
      right = show(item);
      txt = show;
    }
  }
  const seen = new Set([right]),
    d = [];
  for (const x of shuffle(pool)) {
    const t = txt(x);
    if (!seen.has(t)) {
      seen.add(t);
      d.push(t);
    }
    if (d.length == 3) break;
  }
  return {
    prompt,
    ask,
    right,
    opts: shuffle([right, ...d]),
    big: cat.kind == 'kana' || (!fwd && false),
    grid: cat.kind == 'kana' || cat.kind == 'fill',
  };
}

function jpAsk() {
  const e = shared.JQ.q[shared.JQ.i],
    m = jpMake(e),
    retry = shared.JQ.retry.has(e.item.id);
  shared.jpPanel(
    shared.JQ.o.title + ' · ' + (shared.JQ.i + 1) + '/' + shared.JQ.n,
    (b) => {
      b.append(jbar(Math.round((shared.JQ.i / shared.JQ.n) * 100), 'jpbar'));
      const p = shared.el(
        'div',
        'jq' + (m.prompt.length > 6 || e.cat.kind == 'fill' ? ' small' : ''),
        m.prompt,
      );
      b.append(p, shared.el('div', 'jask', m.ask));
      if (e.cat.kind == 'kana' && m.right == e.item.rom) {
        const sp = shared.el('button', 'spk', '🔊');
        sp.onclick = () => jpSpeak(e.item.jp);
        b.append(sp);
      }
      const g = shared.el('div', m.grid ? 'opts grid' : 'opts');
      m.opts.forEach((t) => {
        const bt = shared.el(
          'button',
          'jopt' + (/[ぁ-ヿ]/.test(t) && t.length < 3 ? ' kj' : ''),
          t,
        );
        bt.onclick = () => jpAnswer(e, m, t == m.right, retry);
        g.append(bt);
      });
      b.append(g);
    },
    [['Quit', () => shared.JQ.o.back()]],
  );
}

function jpAnswer(e, m, ok, retry) {
  const id = e.item.id,
    J = shared.S.jp;
  let note = '',
    first = !retry;
  if (first) {
    J.total++;
    if (ok) {
      J.right++;
      shared.S.jp.box[id] = Math.min(3, jbox(id) + 1);
      const x = 5;
      J.xp += x;
      shared.JQ.xp += x;
      note = '+' + x + ' XP' + gainXp(x);
      shared.JQ.right++;
      if (jbox(id) == 3) {
        shared.JQ.mast++;
        note += '\n★ Mastered!';
      }
    } else {
      shared.S.jp.box[id] = Math.max(0, jbox(id) - 1);
      shared.JQ.retry.add(id);
      shared.JQ.q.push(e);
      shared.JQ.n++;
    }
  } else if (ok) {
    J.xp += 2;
    shared.JQ.xp += 2;
    note = '+2 XP' + gainXp(2);
  } else {
    shared.JQ.retry.add(id);
    shared.JQ.q.push(e);
    shared.JQ.n++;
  }
  const it = e.item;
  shared.jpPanel(
    ok ? 'Correct! 正解' : 'Not quite…  もう一度',
    (b) => {
      const c = shared.el('div', 'flash');
      c.append(
        shared.el('div', 'fj' + (it.jp.length > 4 ? ' small' : ''), it.a ? spoken(it) : it.jp),
      );
      if (romShown() || e.cat.kind == 'kana') c.append(shared.el('div', 'fr', it.rom));
      if (it.en) c.append(shared.el('div', 'fe', it.en));
      b.append(c);
      if (!ok)
        b.append(shared.el('div', 'jwrong', 'Answer: ' + m.right + '   (it will come back)'));
      const sp = shared.el('button', 'spk', '🔊 Listen');
      sp.onclick = () => jpSpeak(spoken(it));
      b.append(sp);
      if (note) b.append(shared.el('div', 'sub', note));
    },
    [
      [
        shared.JQ.i + 1 < shared.JQ.n ? 'Next ▶' : 'Finish',
        () => {
          shared.JQ.i++;
          shared.JQ.i < shared.JQ.n ? jpAsk() : shared.jpEnd();
        },
        'go',
      ],
    ],
  );
}

function jpEnd() {
  const J = shared.S.jp;
  J.sessions++;
  const pct = (shared.JQ.right / Math.max(1, shared.JQ.right + shared.JQ.retry.size)) * 100;
  let bonus = '';
  if (pct >= 80) {
    J.xp += 10;
    bonus = '\nGreat session! +10 XP' + gainXp(10);
    shared.JQ.xp += 10;
  }
  const { right, xp, mast, o } = shared.JQ,
    n = shared.JQ.q.length - shared.JQ.retry.size,
    r = jpRank();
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
          right +
            ' answered right the first time · ' +
            shared.JQ.retry.size +
            ' to practise\nJapanese XP earned: +' +
            xp +
            (mast ? '\nNewly mastered: ' + mast : '') +
            bonus +
            '\nRank: ' +
            r.r[1] +
            ' ' +
            r.r[2] +
            ' · ' +
            jpMastered() +
            ' items mastered',
        ),
      );
    },
    [
      ['Again', () => jpQuiz(o.pool, o), 'go'],
      ['Back', o.back],
      ['Close', shared.resume],
    ],
  );
}
