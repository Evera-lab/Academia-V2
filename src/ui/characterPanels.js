import { shared } from '../core/shared.js';
import { pics, place } from '../core/state.js';
import { NPC } from '../data/characters.js';
import { quizStats } from '../learning/quizSystem.js';
import { TEXT } from '../data/uiText.js';
import { GOAL } from '../data/story.js';
import { THINGS } from '../data/readableObjects.js';
import { jpRank, jpMastered } from '../learning/japaneseStudy.js';
import { stage, signed, bondLv } from '../characters/affectionAndTalk.js';
import { CONVO } from '../data/conversations.js';
import { PLACE } from '../world/mapLayout.js';

shared.journal = journal;
shared.roster = roster;
shared.profile = profile;

// Character UI: Journal (player profile), Characters roster, and character profile cards.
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
  i.className = (cls || 'pf') + (id == 'yuwanda' ? ' yuwanda-pf' : '');
  return i;
};
const tags = (l) => {
  const d = el('div', 'tags');
  l.forEach((t) => d.append(el('span', 'pill', t)));
  return d;
};
const sec = (b, label, node) => {
  const d = el('div', 'sec');
  d.append(el('span', 'lab', label), node);
  b.append(d);
};
const meter = (p, cls) => {
  const w = el('div', 'bar'),
    f = el('i', cls || 'pos');
  f.style.width = p + '%';
  w.append(f);
  return w;
};
shared.meter = meter;
const bond = (v) => {
  const w = el('div', 'bar bond'),
    f = el('i', v < 0 ? 'neg' : 'pos');
  f.style.left = (v < 0 ? 50 + v / 2 : 50) + '%';
  f.style.width = Math.abs(v) / 2 + '%';
  w.append(f, el('b'));
  return w;
};
const clock = () =>
  String((shared.S.min / 60) | 0).padStart(2, '0') +
  ':' +
  String((shared.S.min % 60) | 0).padStart(2, '0');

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

function journal() {
  const hid = shared.S.hero || 'me',
    lv = 1 + ((shared.S.xp / 100) | 0),
    total = Object.keys(NPC).reduce((s, id) => s + quizStats(id).done, 0),
    all = Object.keys(NPC).reduce((s, id) => s + quizStats(id).total, 0);
  panel(
    'Journal',
    (b) => {
      const top = el('div', 'top');
      top.append(face(hid, 'pf big'));
      const r = el('div');
      r.append(
        el('div', 'stg big', TEXT.heroNames[hid]),
        el('div', 'sub', 'Level ' + lv + ' · ' + shared.S.xp + ' XP'),
        meter(shared.S.xp % 100, 'xp'),
        el('div', 'sub', 100 - (shared.S.xp % 100) + ' XP to next level'),
      );
      top.append(r);
      b.append(top, el('p', 'desc', TEXT.heroDesc[hid]));
      sec(b, 'Quest: ' + TEXT.questName, el('div', '', '→ ' + GOAL[shared.S.step]));
      sec(b, 'Quest: Stones of the Academy', shared.sqList());
      sec(
        b,
        'Daily task',
        el(
          'div',
          '',
          (shared.S.sq.daily == shared.S.day ? '☑' : '☐') + ' Study geology with Sora (+20 XP)',
        ),
      );
      sec(b, 'Day', el('div', '', 'Day ' + shared.S.day + ' · ' + clock()));
      sec(b, 'Quizzes mastered', el('div', '', total + ' of ' + all));
      sec(
        b,
        'Objects read',
        el(
          'div',
          '',
          Object.keys(shared.S.read || {}).length + ' of ' + THINGS.filter((t) => t.pages).length,
        ),
      );
      sec(
        b,
        'Japanese',
        el(
          'div',
          '',
          jpRank().r[1] + ' ' + jpRank().r[2] + ' · ' + jpMastered() + ' items mastered',
        ),
      );
      sec(b, 'Inventory', el('div', '', shared.inv()));
    },
    [
      ['Study Hall', () => shared.studyHall(), 'go'],
      ['Bag', () => shared.bag()],
      ['日本語 Japanese', shared.japaneseHub],
      ['Characters', roster],
      ['Close', shared.resume],
    ],
  );
}

function roster() {
  panel(
    'Characters',
    (b) => {
      b.append(el('p', 'sub', 'Tap a character to open their profile.'));
      for (const id in NPC) {
        const n = NPC[id],
          a = shared.S.friend[id],
          c = el('div', 'card'),
          d = el('div', 'cb'),
          t = el('div', 'ct');
        t.append(el('strong', '', n.name), el('span', 'role', n.role));
        d.append(t, el('div', 'stg', stage(a) + ' · ' + signed(a)), bond(a));
        c.append(face(id), d);
        c.onclick = () => profile(id, roster);
        b.append(c);
      }
    },
    [
      ['Journal', journal],
      ['Close', shared.resume],
    ],
  );
}

function profile(id, back) {
  back = back || roster;
  const n = NPC[id],
    a = shared.S.friend[id],
    st = quizStats(id);
  const topicsAll = CONVO[id].filter((c) => !c.repair),
    seen = topicsAll.filter((c) => (shared.S.convo[id] || {})[c.id]).length;
  panel(
    n.name + ' · ' + n.role,
    (b) => {
      const top = el('div', 'top');
      top.append(face(id, 'pf big'));
      const r = el('div');
      r.append(
        el('div', 'stg big', 'Bond Lv. ' + bondLv(a) + ' · ' + stage(a)),
        bond(a),
        el('div', 'sub', 'Affection ' + signed(a) + ' (−100 to +100)'),
      );
      top.append(r);
      b.append(top, el('p', 'desc', n.desc), el('p', 'quote', n.motto));
      sec(b, 'Personality', tags(n.traits));
      sec(b, 'Likes', tags(n.likes));
      sec(b, 'Dislikes', tags(n.dislikes));
      sec(b, 'Teaches', el('div', '', shared.learnLabel(id)));
      sec(b, 'Quiz mastery', meter(st.pct, 'acc'));
      b.lastChild.append(el('span', 'sub', st.done + '/' + st.total + ' questions mastered'));
      sec(b, 'Conversations', el('div', '', seen + ' of ' + topicsAll.length + ' topics shared'));
      sec(b, 'Right now', el('div', '', 'At ' + PLACE[place(id)] + ' · ' + clock()));
    },
    [
      ['Back', back],
      ['Close', shared.resume],
    ],
  );
}

shared.$('cb').onclick = () => shared.run && roster();
shared.$('jpb').onclick = () => shared.run && shared.japaneseHub();
