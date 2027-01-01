// Gamification: daily challenge, XP and levels, streak, matching, achievements, hexagon quiz.
import { shared } from '../core/shared.js';
import { shuffle } from '../characters/affectionAndTalk.js';
import { keep } from '../core/saveAndStart.js';
import { draw, level } from './jlptHall.js';

const el = (...a) => shared.el(...a);
export const icon = (n) => globalThis.ICONS?.[n] || 'assets/ui/tea/' + n + '.png';
const day = (d = new Date()) => d.toLocaleDateString('sv'); // local YYYY-MM-DD
const shift = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return day(d); };
const lv = () => shared.S.jlpt?.lv || 'N5';
const G = () => (shared.S.gm ||= { xp: 0, days: [], claimed: {}, got: {}, words: {}, log: [], n: {}, best: {} });
const count = (k, v = 1) => (G().n[k] = (G().n[k] || 0) + v);
const log = (t) => (G().log = [day() + '  ' + t, ...G().log].slice(0, 30));

const need = (l) => 100 + (l - 1) * 25;
function rank() {
  let l = 1, x = G().xp;
  while (x >= need(l)) x -= need(l++);
  const title = l > 50 ? 'Japanese Grandmaster' : l > 30 ? 'Master' : l > 20 ? 'Advanced Scholar' : l > 10 ? 'Scholar' : l > 5 ? 'Apprentice' : 'Beginner';
  return { l, x, need: need(l), title };
}
function toast(text) {
  const t = el('div', 'gtoast', text);
  (document.getElementById('gtoasts') || document.body.appendChild(Object.assign(el('div'), { id: 'gtoasts' }))).append(t);
  setTimeout(() => t.remove(), 3500);
}
// A claim key pays out once only.
function xp(n, why, key) {
  const g = G();
  if (key) { if (g.claimed[key]) return 0; g.claimed[key] = 1; }
  const before = rank().l;
  g.xp += n;
  log(why + '  +' + n + ' XP');
  if (rank().l > before) { log('Reached level ' + rank().l); toast('Level up! Level ' + rank().l + ', ' + rank().title); }
  return n;
}

const MILES = [[3, 10], [7, 50], [14, 100], [30, 200], [60, 400], [100, 750]];
function streak() {
  const set = new Set(G().days);
  let d = set.has(day()) ? day() : shift(day(), -1), now = 0, best = 0, run = 0, prev;
  while (set.has(d)) { now++; d = shift(d, -1); }
  [...set].sort().forEach((x) => { run = prev && shift(prev, 1) === x ? run + 1 : 1; prev = x; best = Math.max(best, run); });
  return { now, best, today: set.has(day()) };
}
// Call after any finished learning activity.
function activity() {
  const g = G();
  if (!g.days.includes(day())) g.days.push(day());
  MILES.forEach(([d, r]) => streak().now >= d && xp(r, d + '-day streak', 'streak' + d));
  check();
  keep();
}

// [id, category, icon, name, description, current value, target, XP]
const n = (k) => () => G().n[k] || 0;
const words = (kanji) => () => Object.keys(G().words).filter((w) => !kanji || /[一-龯]/.test(w)).length;
const ACH = [
  ['first', 'Learning', 'book', 'First Lesson', 'Complete your first lesson', n('lesson'), 1, 10],
  ['v50', 'Learning', 'books', 'Vocabulary Starter', 'Answer 50 different words correctly', words(), 50, 50],
  ['v100', 'Learning', 'scroll', 'Word Collector', 'Answer 100 different words correctly', words(), 100, 100],
  ['k50', 'Learning', 'pencil', 'Kanji Explorer', 'Answer 50 kanji words correctly', words(true), 50, 75],
  ['gr', 'Learning', 'scroll', 'Grammar Master', 'Answer 50 grammar questions', n('grammar'), 50, 75],
  ['d1', 'Challenge', 'flag', 'First Challenge', 'Finish a daily challenge', n('daily'), 1, 20],
  ['perfect', 'Challenge', 'star', 'Perfect Score', 'Finish a quiz with 100% accuracy', n('perfect'), 1, 30],
  ['d30', 'Challenge', 'trophy', 'Challenge Master', 'Finish 30 daily challenges', n('daily'), 30, 200],
  ...[[3, 'Getting Started'], [7, 'Consistent Learner'], [30, 'Dedicated Student'], [100, 'Unstoppable']].map(([d, name]) => ['s' + d, 'Streak', 'calendar', name, d + '-day study streak', () => streak().best, d, d * 3]),
  ['m1', 'Game', 'cup', 'Match Beginner', 'Finish a matching game', n('match'), 1, 10],
  ['fast', 'Game', 'bell', 'Speed Matcher', 'Finish matching within 45 seconds', n('fast'), 1, 25],
  ['h1', 'Game', 'house', 'Hexagon Explorer', 'Finish a hexagon quiz', n('hex'), 1, 20],
  ['hp', 'Game', 'gift', 'Perfect Hexagon', 'Finish a hexagon quiz without mistakes', n('hexPerfect'), 1, 50],
  ...[[2, 'First Level Up'], [10, 'Rising Scholar'], [30, 'Japanese Master']].map(([l, name]) => ['l' + l, 'Progression', 'chart', name, 'Reach level ' + l, () => rank().l, l, l * 5]),
];
function check() {
  ACH.forEach(([id, , , name, , cur, target, reward]) => {
    if (G().got[id] || cur() < target) return;
    G().got[id] = day();
    xp(reward, 'Achievement: ' + name, 'ach' + id);
    toast('Achievement unlocked: ' + name);
  });
}

// Hooks used by the JLPT Hall.
function learn(x, ok) {
  if (x.sec === 'grammar') count('grammar');
  if (ok && ['read', 'write', 'vocab', 'listening'].includes(x.sec)) G().words[(x.e || '').split(' ')[0]] = 1;
}
function exercise(right, total) {
  count('lesson');
  if (right === total) count('perfect');
  xp(10, 'Practice finished');
  activity();
}

function screen(title, build, btns = []) {
  shared.jpPanel(title, build, [...btns, ['Dashboard', dash], ['JLPT Hall', shared.jlptHall]]);
  shared.$('box').classList.add('jlpt');
}
const button = (text, go, cls = '') => Object.assign(el('button', cls, text), { onclick: go });
const bar = (v, max) => Object.assign(el('progress', 'gbar'), { max, value: v });
const tile = (ic, name, sub, go) => {
  const t = button('', go, 'jtile');
  t.append(Object.assign(el('img', 'jseal'), { src: icon(ic), alt: '' }), el('span', 'jname', name), el('span', 'jen', sub));
  return t;
};

// Asks one question, shows the result, then calls next(ok).
function ask(title, x, next) {
  const show = (picked) => screen(title, (b) => {
    if (x.listen) b.append(button('Play audio', () => { const u = new SpeechSynthesisUtterance(x.ctx); u.lang = 'ja-JP'; speechSynthesis.speak(u); }));
    if (x.ctx && (!x.listen || picked != null)) b.append(el('div', 'exctx', x.ctx));
    b.append(el('div', 'jq small jlq', x.q));
    const o = el('div', 'opts');
    x.opts.forEach((c) => {
      const t = button(c, () => show(c), picked != null && c === x.a ? 'gok' : picked === c ? 'gno' : '');
      t.disabled = picked != null;
      o.append(t);
    });
    b.append(o);
    if (picked != null) b.append(el('p', '', (picked === x.a ? 'Correct. ' : 'Answer: ' + x.a + '. ') + (x.e || '')), button('Continue', () => next(picked === x.a), 'go'));
  });
  show(null);
}

function daily() {
  const g = G();
  if (g.daily?.date !== day()) g.daily = { date: day(), lv: lv(), i: 0, right: 0, ms: 0, qs: ['vocab', 'read', 'grammar', 'reading'].flatMap((s) => draw(lv(), s, 2)) };
  const D = g.daily;
  keep();
  if (D.i >= D.qs.length) {
    const next = new Date(); next.setHours(24, 0, 0, 0);
    const m = Math.ceil((next - Date.now()) / 60000);
    return screen('Daily challenge complete', (b) => [
      'Questions: ' + D.qs.length, 'Correct: ' + D.right, 'Incorrect: ' + (D.qs.length - D.right),
      'Accuracy: ' + Math.round((100 * D.right) / D.qs.length) + '%', 'XP earned: 50', 'Time: ' + Math.round(D.ms / 1000) + ' s',
      'Next challenge in ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min',
    ].forEach((t) => b.append(el('p', '', t))));
  }
  const start = Date.now();
  ask('Daily ' + D.lv + ' · ' + (D.i + 1) + '/' + D.qs.length, D.qs[D.i], (ok) => {
    const x = D.qs[D.i];
    D.i++; D.right += ok; D.ms += Math.min(Date.now() - start, 300000);
    learn(x, ok);
    if (D.i === D.qs.length) {
      count('daily'); count('lesson');
      if (D.right === D.i) count('perfect');
      xp(50, 'Daily challenge', 'daily' + D.date);
      activity();
    }
    keep();
    daily();
  });
}

const MODES = [['Japanese → English', 'w', 'm'], ['English → Japanese', 'm', 'w'], ['Kanji → Hiragana', 'w', 'r'], ['Hiragana → Meaning', 'r', 'm']];
function matchMenu() {
  screen('Word matching · ' + lv(), (b) => MODES.forEach((m) => b.append(tile('cup', m[0], 'Best: ' + (G().best[lv() + m[0]] ?? '–'), () => match(m)))));
}
function match(mode) {
  const [name, from, to] = mode, pairs = [], L = lv();
  for (const w of shuffle(level(L).words)) {
    if (pairs.length === 6) break;
    if (w[from] !== w[to] && !pairs.some((p) => p[from] === w[from] || p[to] === w[to])) pairs.push(w);
  }
  let pick, done = 0, miss = 0, start = Date.now(), clock;
  screen(name, (b) => {
    const info = el('div', 'jstats', '');
    const update = () => (info.textContent = `${done}/${pairs.length} matched · ${miss} mistakes · ${Math.round((Date.now() - start) / 1000)} s`);
    const cols = el('div', 'jduo'), left = el('div', 'gcol'), right = el('div', 'gcol');
    shuffle(pairs).forEach((p) => left.append(button(p[from], function () { left.querySelector('.go')?.classList.remove('go'); this.classList.add('go'); pick = [p, this]; })));
    shuffle(pairs).forEach((p) => right.append(button(p[to], function () {
      if (!pick) return;
      const [q, a] = pick;
      if (q !== p) { miss++; this.classList.add('gno'); setTimeout(() => this.classList.remove('gno'), 500); return update(); }
      [a, this].forEach((t) => { t.disabled = true; t.className = 'gok'; });
      pick = null; done++; G().words[p.w] = 1; update();
      if (done === pairs.length) finish();
    })));
    cols.append(left, right);
    b.append(info, cols);
    update();
    clock = setInterval(() => (info.isConnected && done < pairs.length ? update() : clearInterval(clock)), 500);
  });
  function finish() {
    const secs = Math.round((Date.now() - start) / 1000), score = Math.max(0, 600 - miss * 50 - secs * 2), key = L + name;
    G().best[key] = Math.max(G().best[key] || 0, score);
    count('match'); if (secs <= 45) count('fast');
    const got = xp(Math.max(5, 20 - miss * 2) + (miss ? 0 : 10), 'Word matching');
    activity();
    screen('Round complete', (b) => b.append(el('p', '', `Score ${score} (best ${G().best[key]}) · ${secs} s · ${miss} mistakes · +${got} XP`)), [['Play again', () => match(mode), 'go']]);
  }
}

const CATS = [['Vocabulary', 'vocab'], ['Kanji', 'read'], ['Grammar', 'grammar'], ['Reading', 'reading'], ['Mixed', null]];
const ROWS = { 7: [2, 3, 2], 13: [4, 5, 4], 19: [3, 4, 5, 4, 3] };
function hexMenu() {
  let cat = CATS[4];
  const show = () => screen('Hexagon quiz · ' + lv(), (b) => {
    const c = el('div', 'jsecs');
    CATS.forEach((k) => c.append(button(k[0], () => { cat = k; show(); }, k === cat ? 'go' : '')));
    b.append(c, el('p', 'sub', 'Board size'));
    [['Beginner', 7], ['Intermediate', 13], ['Advanced', 19]].forEach(([t, size]) => b.append(tile('house', t, size + ' hexagons', () => hex(cat, size))));
  });
  show();
}
function hex(cat, size) {
  const mixed = () => shuffle(['vocab', 'read', 'grammar', 'reading'].flatMap((s) => draw(lv(), s, 8)));
  const main = cat[1] ? draw(lv(), cat[1], size) : [];
  const qs = [...main, ...mixed().filter((x) => !main.some((y) => y.key === x.key))].slice(0, size);
  const state = [];
  const board = () => screen('Hexagon quiz', (b) => {
    const right = state.filter((s) => s === true).length, left = size - state.filter((s) => s != null).length;
    b.append(el('div', 'jstats', `Score ${right * 10} · ${left} left`));
    let i = 0;
    const grid = el('div', 'hive');
    ROWS[size].forEach((len) => {
      const row = el('div', 'hrow');
      for (let k = 0; k < len; k++) {
        const j = i++, s = state[j];
        const h = button(s == null ? String(j + 1) : s ? '✓' : '✗', () => ask('Hexagon ' + (j + 1), qs[j], (ok) => {
          state[j] = ok; learn(qs[j], ok);
          if (state.filter((v) => v != null).length < size) return board();
          const r = state.filter(Boolean).length;
          count('hex'); if (r === size) count('hexPerfect');
          const got = xp(30, 'Hexagon quiz') + (r === size ? xp(20, 'Perfect board') : 0);
          activity();
          screen('Board complete', (m) => m.append(el('p', '', `${r}/${size} correct · ${r * 10} points · +${got} XP`)), [['New board', hexMenu, 'go']]);
        }), 'hex' + (s == null ? '' : s ? ' gok' : ' gno'));
        h.disabled = s != null;
        row.append(h);
      }
      grid.append(row);
    });
    b.append(grid);
  });
  board();
}

function gallery() {
  screen('Achievements', (b) => {
    let cat;
    ACH.forEach(([id, c, ic, name, desc, cur, target, reward]) => {
      if (c !== cat) b.append(el('p', 'sub', (cat = c)));
      const on = G().got[id], row = el('div', 'gach' + (on ? ' on' : ''));
      row.append(Object.assign(el('img'), { src: icon(ic), alt: '' }), el('b', '', name), el('span', '', `${desc} · ${reward} XP · ${on ? 'unlocked ' + on : Math.min(cur(), target) + '/' + target}`), bar(on ? target : cur(), target));
      b.append(row);
    });
  });
}

function calendar() {
  const s = streak(), now = new Date(), y = now.getFullYear(), m = now.getMonth();
  screen('Study streak', (b) => {
    b.append(el('div', 'jstats', `🔥 ${s.now} days · longest ${s.best}`), el('p', '', s.today ? 'Today is done. See you tomorrow.' : s.now ? 'Finish one activity today to keep your streak.' : 'Finish one activity to start a streak.'));
    b.append(el('p', 'sub', now.toLocaleString('en', { month: 'long', year: 'numeric' })));
    const c = el('div', 'gcal');
    'SMTWTFS'.split('').forEach((d) => c.append(el('b', '', d)));
    for (let i = 0; i < new Date(y, m, 1).getDay(); i++) c.append(el('span'));
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const k = day(new Date(y, m, d));
      c.append(el('span', (G().days.includes(k) ? 'done' : '') + (k === day() ? ' today' : ''), String(d)));
    }
    b.append(c, el('p', 'sub', 'Milestones'));
    MILES.forEach(([d, r]) => b.append(el('p', '', `${d} days · ${r} XP · ${G().claimed['streak' + d] ? 'claimed' : Math.min(s.now, d) + '/' + d}`)));
  });
}

function dash() {
  check(); keep();
  const r = rank(), s = streak(), D = G().daily?.date === day() ? G().daily : null;
  const done = D?.i || 0, total = D?.qs.length || 8;
  screen('Study dashboard', (b) => {
    b.append(el('div', 'jstats', `Level ${r.l} · ${r.title}`), bar(r.x, r.need), el('p', '', `${r.x}/${r.need} XP to next level · ${G().xp} XP total`));
    b.append(el('p', '', `Streak ${s.now} · longest ${s.best} · achievements ${Object.keys(G().got).length}/${ACH.length}`));
    b.append(tile('flag', 'Daily challenge', `${done}/${total} · 50 XP · ${done >= total ? 'Completed' : done ? 'Continue' : 'Start'}`, daily), bar(done, total));
    const q = el('div', 'jduo');
    q.append(tile('cup', 'Word matching', '20+ XP', matchMenu), tile('house', 'Hexagon quiz', '30+ XP', hexMenu), tile('trophy', 'Achievements', 'Badges', gallery), tile('calendar', 'Streak', 'Calendar', calendar));
    b.append(q, el('p', 'sub', 'Recent activity'));
    (G().log.length ? G().log.slice(0, 8) : ['Nothing yet. Start the daily challenge.']).forEach((t) => b.append(el('p', '', t)));
  });
}
shared.gm = { dash, learn, exercise };
