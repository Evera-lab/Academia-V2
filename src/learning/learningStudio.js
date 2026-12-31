import { shared } from '../core/shared.js';
import { SUBJ } from '../data/courseContent.js';
import { NPC } from '../data/characters.js';
import { face, panel } from '../ui/characterPanels.js';
import { characterName } from '../render/drawScene.js';
import { jpMastered } from './japaneseStudy.js';
import { toast, ITEMS, bagCount } from '../ui/inventoryBag.js';
import { shuffle, gainXp, mood } from '../characters/affectionAndTalk.js';

shared.learnEntry = learnEntry;
shared.studyHall = studyHall;
shared.learnHome = learnHome;
shared.learnStart = learnStart;
shared.learnAsk = learnAsk;
shared.learnEnd = learnEnd;

// ===== Learning Studio: every teacher has a subject, every subject has its own screen =====
export const TEACH = {
  arthur: ['math'],
  evelyn: ['english', 'japanese'],
  felix: ['science'],
  sora: ['geology'],
  yuwanda: ['design'],
  aressaga: ['arch'],
};
export const subjProg = (s) => {
  shared.S.learn = shared.S.learn || {};
  return shared.S.learn[s] || (shared.S.learn[s] = { done: {}, xp: 0 });
};
export const lsDone = (s) =>
  SUBJ[s].lessons ? SUBJ[s].lessons.filter((l) => subjProg(s).done[l.id]).length : 0;
const learnLabel = (id) =>
  !TEACH[id] ? NPC[id].role : TEACH[id].map((s) => SUBJ[s].short || SUBJ[s].name).join(' & ');
shared.learnLabel = learnLabel;
shared.LQ = null;
shared.LNUM = null;
shared.LCUR = null;
export const lroot = (s) => {
  const L = shared.$('learn');
  L.hidden = false;
  L.innerHTML = '';
  const r = shared.el('div', 'lr ' + SUBJ[s].cls);
  L.append(r);
  return r;
};
export function lhead(r, s, title, back, backLabel) {
  const D = SUBJ[s],
    h = shared.el('div', 'lh'),
    b = shared.el('button', '', backLabel || '← Academy');
  b.onclick = back;
  const c = shared.el('div', 'lchip');
  c.append(
    face(D.teacher, 'pf'),
    shared.el('span', '', characterName(D.teacher) + ' · ' + subjProg(s).xp + ' XP'),
  );
  h.append(b, shared.el('div', 'lt', title), c);
  r.append(h);
}
export const lstars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
// Result stars that stamp in one by one, on the parchment page.
export function bigStars(r, stars) {
  r.classList.add('pq');
  const big = shared.el('div', 'big');
  big.setAttribute('role', 'img');
  big.setAttribute('aria-label', stars + ' of 3 stars');
  [...lstars(stars)].forEach((star, k) => {
    const e = shared.el('span', '', star);
    e.style.animationDelay = k * 0.18 + 's';
    big.append(e);
  });
  return big;
}
function openSubject(s) {
  const D = SUBJ[s];
  shared.LCUR = s;
  if (D.special) {
    shared.$('modal').classList.remove('talk');
    shared.$('learn').hidden = true;
    return shared.japaneseHub();
  }
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.$('modal').hidden = true;
  shared.$('modal').classList.remove('talk');
  shared.$('learn').hidden = false;
  shared.LQ = null;
  shared.learnHome(s);
}
export function learnExit() {
  shared.$('learn').hidden = true;
  shared.$('learn').innerHTML = '';
  shared.LQ = null;
  shared.LNUM = null;
  shared.resume();
}
function learnEntry(id) {
  const subs = TEACH[id];
  if (subs.length == 1) return openSubject(subs[0]);
  shared.show(
    characterName(id),
    'What would you like to learn today?',
    [...subs.map((s) => [SUBJ[s].name, () => openSubject(s)]), ['Back', () => shared.interact(id)]],
    shared.pf(id),
  );
}
function studyHall() {
  panel(
    'Study Hall',
    (b) => {
      b.append(
        shared.el(
          'p',
          'sub',
          'Every teacher has a skill to share, and every subject has its own study room. Pick one.',
        ),
      );
      Object.keys(SUBJ).forEach((s) => {
        const D = SUBJ[s],
          c = shared.el('div', 'card'),
          d = shared.el('div', 'cb'),
          t = shared.el('div', 'ct');
        t.append(
          shared.el('strong', '', D.name),
          shared.el('span', 'role', characterName(D.teacher)),
        );
        d.append(
          t,
          shared.el(
            'div',
            'sub',
            D.special
              ? jpMastered() + ' items mastered'
              : lsDone(s) +
                  ' of ' +
                  D.lessons.length +
                  ' ' +
                  D.word.toLowerCase() +
                  's complete · ' +
                  D.tag,
          ),
        );
        c.append(face(D.teacher), d);
        c.onclick = () => openSubject(s);
        b.append(c);
      });
    },
    [['Close', shared.resume]],
  );
}
// ---- subject home: the path of lessons
function learnHome(s) {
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
    tot = D.lessons.length,
    mt = shared.el('div', 'lmeter'),
    mi = shared.el('i');
  mi.style.width = Math.round((n / tot) * 100) + '%';
  mt.append(mi);
  say.append(
    mt,
    shared.el('div', 'lsub', n + ' of ' + tot + ' ' + D.word.toLowerCase() + 's complete'),
  );
  hero.append(say);
  m.append(hero);
  const cards = shared.el('div', 'lcards');
  D.lessons.forEach((l, i) => {
    const lock = i > 0 && !P.done[D.lessons[i - 1].id],
      c = shared.el('div', 'lcard' + (lock ? ' lock' : ''));
    c.append(
      shared.el('div', 'lnum', D.word + ' ' + (i + 1)),
      shared.el('div', 'lct', l.t),
      shared.el('div', 'lsub', l.s),
      shared.el('div', 'lstars', lock ? '🔒' : lstars(P.done[l.id] || 0)),
    );
    c.onclick = () =>
      lock ? toast('Finish the previous ' + D.word.toLowerCase() + ' first') : learnSlides(s, i, 0);
    cards.append(c);
  });
  m.append(cards);
  if (P.badge) m.append(shared.el('p', 'lsub', '★ Mastery charm earned: ' + ITEMS[D.badge].n));
  r.append(m);
}
export function learnSlides(s, li, i) {
  const D = SUBJ[s],
    L = D.lessons[li],
    sl = L.slides[i],
    r = lroot(s);
  lhead(r, s, D.word + ' ' + (li + 1) + ' · ' + L.t, () => shared.learnHome(s), '← Path');
  const m = shared.el('div', 'lm'),
    dots = shared.el('div', 'ldots');
  L.slides.forEach((_, k) => dots.append(shared.el('i', k <= i ? 'on' : '')));
  m.append(dots);
  const c = shared.el('div', 'lslide');
  c.append(shared.el('h3', '', sl[0]), shared.el('p', '', sl[1]));
  if (sl[2]) c.append(shared.el('div', 'lex', sl[2]));
  m.append(c);
  const f = shared.el('div', 'lfoot');
  if (i) {
    const p = shared.el('button', '', '◀ Back');
    p.onclick = () => learnSlides(s, li, i - 1);
    f.append(p);
  }
  const last = i == L.slides.length - 1,
    nx = shared.el('button', 'go', last ? 'Start practice ▶' : 'Next ▶');
  nx.onclick = last ? () => shared.learnStart(s, li) : () => learnSlides(s, li, i + 1);
  f.append(nx);
  m.append(f);
  r.append(m);
}
// ---- practice
function learnStart(s, li) {
  const L = SUBJ[s].lessons[li];
  shared.LQ = {
    s,
    li,
    q: shuffle(L.qs.map((q, i) => ({ ...q, id: i }))),
    i: 0,
    first: 0,
    total: L.qs.length,
    miss: new Set(),
  };
  shared.learnAsk();
}
function learnAsk(fb) {
  const { s, i, q } = shared.LQ,
    item = q[i],
    D = SUBJ[s],
    r = lroot(s);
  lhead(
    r,
    s,
    D.word + ' ' + (shared.LQ.li + 1) + ' · Practice',
    () => shared.learnHome(s),
    '✕ Quit',
  );
  const m = shared.el('div', 'lm'),
    dots = shared.el('div', 'ldots');
  r.classList.add('pq');
  const log = shared.LQ.log || [];
  q.forEach((_, k) => dots.append(shared.el('i', k in log ? (log[k] ? 'ok' : 'no') : k == i ? 'now' : '')));
  m.append(dots);
  const qe = shared.el('div', 'lq');
  if (item.qh) qe.innerHTML = item.qh;
  else qe.textContent = item.q;
  m.append(qe);
  shared.LNUM = null;
  const t = item.t || 'mc';
  if (t == 'mc') {
    item.ord = item.ord || shuffle(item.o.map((_, k) => k));
    const w = shared.el('div', 'lopts' + (item.h ? ' vis' : ''));
    item.ord.forEach((k) => {
      const b = shared.el(
        'button',
        fb ? (k == item.a ? 'right' : k == fb.pick ? 'wrong' : '') : '',
      );
      if (item.h) b.innerHTML = item.o[k];
      else b.textContent = item.o[k];
      if (fb) b.disabled = true;
      else b.onclick = () => learnJudge(item, k == item.a, k);
      w.append(b);
    });
    m.append(w);
  } else if (t == 'num') {
    shared.LNUM = { v: fb ? fb.pick : '', fb, item };
    const d = shared.el('div', 'lnumd', shared.LNUM.v || '?');
    d.id = 'lnum';
    m.append(d);
    const kp = shared.el('div', 'lkeys');
    ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', '.'].forEach((k) => {
      const b = shared.el('button', '', k);
      b.disabled = !!fb;
      b.onclick = () => numKey(k);
      kp.append(b);
    });
    m.append(kp);
    const ok = shared.el('button', 'go', 'Check answer');
    ok.style.cssText = 'display:block;margin:12px auto 0;width:100%;max-width:320px';
    ok.disabled = !!fb;
    ok.onclick = () => numKey('↵');
    m.append(ok);
  } else if (t == 'build') {
    item.tok = item.tok || shuffle([...item.w, ...(item.x || [])].map((w, k) => ({ w, k })));
    item.sel = fb ? fb.sel : item.sel || [];
    const line = shared.el('div', 'lline'),
      tray = shared.el('div', 'ltray');
    const draw = () => {
      line.innerHTML = '';
      tray.innerHTML = '';
      item.sel.forEach((k) => {
        const b = shared.el('button', '', item.tok.find((x) => x.k == k).w);
        b.disabled = !!fb;
        b.onclick = () => {
          item.sel = item.sel.filter((x) => x != k);
          draw();
        };
        line.append(b);
      });
      item.tok
        .filter((x) => !item.sel.includes(x.k))
        .forEach((x) => {
          const b = shared.el('button', '', x.w);
          b.disabled = !!fb;
          b.onclick = () => {
            item.sel.push(x.k);
            draw();
          };
          tray.append(b);
        });
      chk.disabled = !!fb || !item.sel.length;
    };
    const chk = shared.el('button', 'go', 'Check');
    chk.onclick = () => {
      const a = item.sel.map((k) => item.tok.find((x) => x.k == k).w).join(' ');
      learnJudge(item, a == item.w.join(' '), null, { sel: [...item.sel] });
    };
    m.append(line, tray);
    const f = shared.el('div', 'lfoot');
    f.append(chk);
    m.append(f);
    draw();
  } else if (t == 'sw') {
    item.ord = item.ord || shuffle(item.o.map((_, k) => k));
    const rm = shared.el('div', 'lroom'),
      pk = fb ? item.o[fb.pick] : null;
    rm.style.background = item.base;
    rm.append(shared.el('div', 'wn'), shared.el('div', 'fl'));
    const sf = shared.el('div', 'sf');
    if (pk) sf.style.background = pk;
    rm.append(sf);
    m.append(rm);
    const w = shared.el('div', 'lsw');
    item.ord.forEach((k) => {
      const b = shared.el(
          'button',
          fb ? (k == item.a ? 'right' : k == fb.pick ? 'wrong' : '') : '',
        ),
        sw = shared.el('i');
      sw.style.background = item.o[k];
      b.append(sw, shared.el('span', '', item.n[k]));
      if (fb) b.disabled = true;
      else b.onclick = () => learnJudge(item, k == item.a, k);
      w.append(b);
    });
    m.append(w);
  }
  if (fb) {
    const ok = fb.ok,
      box = shared.el('div', 'lfb ' + (ok ? 'ok' : 'no')),
      ans =
        t == 'build'
          ? item.w.join(' ')
          : t == 'num'
            ? item.a
            : t == 'sw'
              ? item.n[item.a]
              : item.h
                ? ''
                : item.o[item.a];
    box.append(
      shared.el('b', '', ok ? D.fb[0] : D.fb[1]),
      document.createTextNode((item.e || '') + (!ok && ans ? '\n\nAnswer: ' + ans : '')),
    );
    m.append(box);
    const f = shared.el('div', 'lfoot'),
      c = shared.el(
        'button',
        'go',
        shared.LQ.i + 1 < shared.LQ.q.length ? 'Continue ▶' : 'See results',
      );
    c.onclick = () => {
      shared.LQ.i++;
      shared.LQ.i < shared.LQ.q.length ? shared.learnAsk() : shared.learnEnd();
    };
    f.append(c);
    m.append(f);
  }
  r.append(m);
  m.scrollTop = 0;
}
function numKey(k) {
  if (!shared.LNUM || shared.LNUM.fb) return;
  let v = shared.LNUM.v;
  if (k == '⌫') v = v.slice(0, -1);
  else if (k == '↵') {
    if (!v) return;
    const it = shared.LNUM.item;
    return learnJudge(it, Math.abs(parseFloat(v) - parseFloat(it.a)) < 1e-9, v);
  } else if (v.length < 7 && (k != '.' || !v.includes('.'))) v += k;
  shared.LNUM.v = v;
  shared.$('lnum').textContent = v || '?';
}
function learnJudge(item, ok, pick, extra) {
  (shared.LQ.log ||= [])[shared.LQ.i] = ok;
  const first = !item.retry;
  if (ok && first) shared.LQ.first++;
  if (!ok && first) {
    shared.LQ.miss.add(item.id);
    shared.LQ.q.push({ ...item, retry: true, ord: null, tok: null, sel: null });
  }
  shared.learnAsk({ ok, pick, ...(extra || {}) });
}
function learnEnd() {
  const { s, li } = shared.LQ,
    D = SUBJ[s],
    L = D.lessons[li],
    P = subjProg(s),
    r = lroot(s),
    acc = shared.LQ.first / shared.LQ.total,
    stars = acc >= 0.9 ? 3 : acc >= 0.6 ? 2 : 1;
  const firstTime = !P.done[L.id];
  P.done[L.id] = Math.max(P.done[L.id] || 0, stars);
  const xp = firstTime ? 30 + stars * 5 : 8;
  P.xp += xp;
  let lv = gainXp(xp),
    bond = '';
  if (firstTime && NPC[D.teacher]) bond = mood(D.teacher, 3);
  let extra = '';
  if (!P.badge && lsDone(s) == D.lessons.length) {
    P.badge = 1;
    const ok = shared.addItem(D.badge);
    extra =
      '\n\n★ Mastery charm earned: ' +
      ITEMS[D.badge].n +
      (ok ? ' (in your Bag)' : ' (Bag is full!)');
  }
  lhead(r, s, D.word + ' ' + (li + 1) + ' complete', () => shared.learnHome(s), '← Path');
  const m = shared.el('div', 'lm'),
    c = shared.el('div', 'lres');
  c.append(
    bigStars(r, stars),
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
    again = shared.el('button', '', 'Practise again'),
    back = shared.el('button', '', 'Back to path');
  again.onclick = () => shared.learnStart(s, li);
  back.onclick = () => shared.learnHome(s);
  f.append(again);
  if (li + 1 < D.lessons.length) {
    const n = shared.el('button', 'go', D.word + ' ' + (li + 2) + ' ▶');
    n.onclick = () => learnSlides(s, li + 1, 0);
    f.append(n);
  }
  f.append(back);
  m.append(f);
  r.append(m);
  shared.LQ = null;
}
document.addEventListener('keydown', (e) => {
  const L = shared.$('learn');
  if (!L || L.hidden) return;
  if (e.key == 'Escape') {
    e.preventDefault();
    return shared.LQ && shared.LCUR ? shared.learnHome(shared.LCUR) : learnExit();
  }
  if (shared.LNUM && !shared.LNUM.fb) {
    if (/^[0-9.]$/.test(e.key)) numKey(e.key);
    else if (e.key == 'Backspace') numKey('⌫');
    else if (e.key == 'Enter') numKey('↵');
  }
});
// Japanese: keep the existing hub, but show it full-screen like the other study rooms.
{
  const _jp = shared.jpPanel;
  shared.jpPanel = function (t, b, x) {
    shared.$('modal').classList.remove('talk');
    shared.$('modal').classList.add('learnfull');
    _jp(t, b, x);
  };
}
{
  const _rs = shared.resume;
  shared.resume = function () {
    shared.$('modal').classList.remove('learnfull');
    _rs();
  };
}
{
  const _je = shared.jpEnd;
  shared.jpEnd = function () {
    _je();
    if (jpMastered() >= 10 && !bagCount('b_japan') && !shared.S.found.crane) {
      shared.S.found.crane = 1;
      shared.addItem('b_japan');
    }
  };
}
shared.$('lb').onclick = () => shared.run && studyHall();
