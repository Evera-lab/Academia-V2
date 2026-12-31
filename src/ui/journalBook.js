import { shared } from '../core/shared.js';
import { NPC } from '../data/characters.js';
import { TEXT } from '../data/uiText.js';
import { GOAL } from '../data/story.js';
import { THINGS } from '../data/readableObjects.js';
import { CONVO } from '../data/conversations.js';
import { PLACE } from '../world/mapLayout.js';
import { place } from '../core/state.js';
import { quizStats } from '../learning/quizSystem.js';
import { jpRank, jpMastered } from '../learning/japaneseStudy.js';
import { stage, signed, bondLv } from '../characters/affectionAndTalk.js';
import { face } from './characterPanels.js';
import { book } from './bookShell.js';

shared.journal = (tab) => journal(tab);
shared.roster = () => people();
// back: where to return to, used when the profile is opened from a conversation.
shared.profile = (id, back) => journal('profile', id, back);

const el = (...a) => shared.el(...a);
const hero = () => shared.S.hero || 'me';
const nameOf = (id) => (id == hero() ? TEXT.heroNames[id] : null) || NPC[id]?.name || TEXT.heroNames[id] || id;
const clock = () =>
  String((shared.S.min / 60) | 0).padStart(2, '0') + ':' + String((shared.S.min % 60) | 0).padStart(2, '0');
const cast = () => [hero(), ...Object.keys(NPC).filter((id) => id != hero())];

const block = (title, ...nodes) => {
  const s = el('section', 'bsec');
  s.append(el('h4', '', title), ...nodes);
  return s;
};
const rows = (list) => {
  const d = el('dl', 'stats');
  for (const [k, v] of list) {
    const r = el('div');
    r.append(el('dt', '', k), el('dd', '', String(v)));
    d.append(r);
  }
  return d;
};
const ledger = (title, list) => block(title, rows(list));
const hearts = (a) => {
  const h = el('span', 'hearts');
  for (const x of [0, 20, 40, 60, 80]) h.append(el('i', a > x ? 'on' : ''));
  return h;
};
const gauge = (pct) => {
  const b = el('div', 'bar'),
    i = el('i');
  i.style.width = Math.max(0, Math.min(100, pct)) + '%';
  b.append(i);
  return b;
};
const head = (title, note) => {
  const d = el('div', 'jhead');
  d.append(el('h3', '', title), el('span', '', note));
  return d;
};
function seal(label, value, ...nodes) {
  const d = el('div', 'xprow'),
    s = el('div', 'seal'),
    t = el('div');
  s.append(el('small', '', label), el('b', '', String(value)));
  t.append(...nodes);
  d.append(s, t);
  return d;
}

function profilePage(right, id) {
  if (id == hero()) {
    const xp = shared.S.xp,
      lv = 1 + ((xp / 100) | 0),
      jp = jpRank().r,
      best = Math.max(0, ...Object.values(shared.S.friend || {})),
      bonds = Object.keys(NPC)
        .filter((k) => k != id)
        .map((k) => {
          const a = shared.S.friend[k] || 0,
            b = el('button', 'bond');
          b.append(el('strong', '', nameOf(k)), hearts(a), el('em', '', stage(a) + ' ' + signed(a)));
          b.onclick = () => journal('profile', k);
          return b;
        });
    right.append(
      head(nameOf(id), 'Student record'),
      seal('LEVEL', lv, gauge(xp % 100), el('span', '', (xp % 100) + ' / 100 XP to level ' + (lv + 1))),
      el('p', 'desc', TEXT.heroDesc[id] || NPC[id]?.desc || ''),
      ledger('Current rank', [
        ['Japanese', jp[1] + ' · ' + jp[2]],
        ['Friendship', stage(best)],
        ['Coins', shared.S.coins ?? 0],
      ]),
      block('Friendships', ...bonds),
    );
    return;
  }
  const n = NPC[id],
    a = shared.S.friend[id] || 0,
    st = quizStats(id),
    talks = (CONVO[id] || []).filter((c) => !c.repair),
    seen = talks.filter((c) => (shared.S.convo[id] || {})[c.id]).length;
  right.append(
    head(n.name, stage(a)),
    seal('BOND', bondLv(a), hearts(a), el('span', '', 'Affection ' + signed(a))),
    el('p', 'desc', n.desc),
    el('p', 'quote', n.motto),
    ledger('About', [
      ['Teaches', shared.learnLabel(id)],
      ['Where', PLACE[place(id)] || '—'],
      ['Traits', n.traits.join(', ')],
      ['Likes', n.likes.join(', ')],
      ['Dislikes', n.dislikes.join(', ')],
      ['Mastery', st.done + ' of ' + st.total],
      ['Stories shared', seen + ' of ' + talks.length],
    ]),
  );
}

function quest(title, done, pct, body) {
  const d = el('details', 'quest'),
    s = el('summary');
  d.open = !done;
  s.append(el('h4', '', title), el('span', 'stamp ' + (done ? 'done' : 'active'), done ? 'COMPLETE' : 'ACTIVE'));
  d.append(s);
  if (pct != null) d.append(gauge(pct));
  d.append(body);
  return d;
}

function questPage(right) {
  const step = shared.S.step,
    last = GOAL.length - 1,
    list = el('ol', 'steps');
  GOAL.slice(0, last).forEach((g, i) => list.append(el('li', i < step ? 'ok' : i == step ? 'now' : '', g)));
  const daily = shared.S.sq.daily == shared.S.day;
  right.append(
    head('Quests', 'Day ' + shared.S.day),
    quest(TEXT.questName, step >= last, (step / last) * 100, list),
    quest('Chapter 01: A New Beginning', shared.S.ch1?.s >= 7, null, shared.ch1List()),
    quest('Stones of the Academy', false, null, shared.sqList()),
    quest('Daily task', daily, null, el('div', 'qs', 'Study geology with Sora (+20 XP)')),
  );
}

function recordPage(right) {
  const marks = el('div', 'marks');
  for (const [name, got] of shared.achievementList()) marks.append(el('span', got ? 'mark got' : 'mark', (got ? '★ ' : '☆ ') + name));
  right.append(
    head('Records', 'Day ' + shared.S.day + ' · ' + clock()),
    rows([
      ['Total XP', shared.S.xp],
      ['Quizzes mastered', Object.keys(NPC).reduce((n, k) => n + quizStats(k).done, 0)],
      ['Japanese mastered', jpMastered()],
      ['Objects read', Object.keys(shared.S.read || {}).length + ' of ' + THINGS.filter((t) => t.pages).length],
    ]),
    ledger('Mastery', Object.keys(NPC).map((k) => [shared.learnLabel(k), quizStats(k).pct + '%'])),
    block('Achievements', marks),
    block('In your bag', el('p', 'desc', shared.inv())),
  );
}

function journal(tab = 'profile', who, back) {
  const ids = cast(),
    id = ids.includes(who) ? who : hero(),
    page = book(tab, 'journal');

  const left = el('div', 'lpage ' + tab),
    frame = el('figure', 'portrait'),
    strip = el('div', 'castrow');
  frame.append(face(id, 'art'));
  for (const other of ids) {
    const b = el('button', other == id ? 'on' : '');
    b.append(face(other, 'art'));
    b.title = nameOf(other);
    b.setAttribute('aria-label', nameOf(other));
    b.setAttribute('aria-pressed', other == id);
    b.onclick = () => journal('profile', other, back);
    strip.append(b);
  }
  const actions = el('div', 'jactions');
  for (const [label, go] of [['Study Hall', () => shared.studyHall()], ['日本語', () => shared.japaneseHub()]]) {
    const b = el('button', '', label);
    b.onclick = go;
    actions.append(b);
  }
  left.append(frame, el('h2', '', nameOf(id)), el('p', 'sub', NPC[id]?.role || 'Your story'), strip, actions);
  if (back) {
    const b = el('button', 'backtalk', '← Back to conversation');
    b.onclick = back;
    left.append(b);
  }

  const right = el('div', 'rpage');
  if (tab == 'quests') questPage(right);
  else if (tab == 'records') recordPage(right);
  else profilePage(right, id);
  page.append(left, right);
  shared.$('box').querySelector('.btabs .on').focus({ preventScroll: true });
}

function people() {
  const page = book('people', 'people');
  page.append(el('p', 'sub', 'Choose a student card to open their profile.'));
  const grid = el('div', 'cards');
  for (const id in NPC) {
    if (id == hero()) continue;
    const n = NPC[id],
      a = shared.S.friend[id] || 0,
      c = el('button', 'pcard');
    c.append(face(id, 'art'), el('strong', '', n.name), el('span', 'role', n.role), el('span', 'stg', stage(a) + ' · ' + signed(a)));
    c.onclick = () => journal('profile', id);
    grid.append(c);
  }
  page.append(grid);
}

shared.$('jb').onclick = () => shared.run && journal();
shared.$('cb').onclick = () => shared.run && people();
