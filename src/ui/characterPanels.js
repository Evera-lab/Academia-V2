import { shared } from '../core/shared.js';
import { pics } from '../core/state.js';
import { NPC } from '../data/characters.js';
import { quizStats } from '../learning/quizSystem.js';
import { TEXT } from '../data/uiText.js';
import { jpMastered } from '../learning/japaneseStudy.js';
import { stage, signed, bondLv } from '../characters/affectionAndTalk.js';


// Shared UI helpers, the generic panel window, and the character column beside the Bag.
const el = (t, c, x) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (x != null) e.textContent = x;
  return e;
};
shared.el = el;
export const face = (id, cls) => {
  const i = new Image();
  i.src = pics[id].portrait.toDataURL();
  i.className = cls || 'pf';
  return i;
};
const meter = (p, cls) => {
  const w = el('div', 'bar'),
    f = el('i', cls || 'pos');
  f.style.width = p + '%';
  w.append(f);
  return w;
};
shared.meter = meter;
export function panel(title, build, btns) {
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  const b = shared.$('box');
  b.innerHTML = '';
  b.className = '';
  b.append(el('h2', '', title));
  build(b);
  for (const [t, f] of btns) {
    const e = el('button', '', t);
    e.onclick = f;
    b.append(e);
  }
  shared.$('modal').hidden = false;
  b.scrollTop = 0;
}

shared.$('jpb').onclick = () => shared.run && shared.japaneseHub();

// Character column beside the Bag: portrait, stats, and a roster to switch who is shown.
shared.heroCard = () => {
  const hid = shared.S.hero || 'me',
    ids = [hid, ...Object.keys(NPC).filter((x) => x !== hid)],
    id = ids.includes(shared.WHO) ? shared.WHO : hid,
    me = id === hid,
    wrap = el('div', 'hero'),
    list = el('div', 'roster'),
    info = el('div', 'sheet'),
    stats = el('dl', 'stats');
  ids.forEach((k) => {
    const b = el('button', k === id ? 'on' : '');
    b.append(face(k, 'av'));
    b.title = b.ariaLabel = k === hid ? TEXT.heroNames[hid] : NPC[k].name;
    b.onclick = () => {
      shared.WHO = k;
      shared.bag();
    };
    list.append(b);
  });
  const xp = shared.S.xp,
    a = me ? 0 : shared.S.friend[id],
    q = me ? null : quizStats(id),
    rows = me
      ? [
          ['Total XP', xp],
          ['Day', shared.S.day],
          ['Quizzes', Object.keys(NPC).reduce((n, k) => n + quizStats(k).done, 0)],
          ['Japanese', jpMastered()],
          ['Objects read', Object.keys(shared.S.read || {}).length],
          ['Items', Object.values(shared.S.bag || {}).filter((n) => n > 0).length],
        ]
      : [
          ['Bond level', bondLv(a)],
          ['Affection', signed(a)],
          ['Relationship', stage(a)],
          ['Mastery', q.pct + '%'],
          ['Quizzes', q.done + '/' + q.total],
          ['Teaches', shared.learnLabel(id)],
        ];
  rows.forEach(([k, v]) => {
    const d = el('div');
    d.append(el('dt', '', k), el('dd', '', String(v)));
    stats.append(d);
  });
  info.append(
    el('h3', '', me ? TEXT.heroNames[hid] : NPC[id].name),
    el('div', 'sub', me ? 'Level ' + (1 + ((xp / 100) | 0)) + ' · ' + (xp % 100) + '/100 XP' : NPC[id].role),
    meter(me ? xp % 100 : q.pct, 'xp'),
    face(id, 'art'),
    stats,
  );
  wrap.append(list, info);
  return wrap;
};
