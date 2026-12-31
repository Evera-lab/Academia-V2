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
import { book, iconEl } from './bookShell.js';
import { icon } from './gameIcons.js';

shared.journal = () => journal();
shared.roster = () => people();
// back: where to return to, used when the profile is opened from a conversation.
shared.profile = (id, back) => journal('profile', id, back);

const el = (...a) => shared.el(...a);
const hero = () => shared.S.hero || 'me';
const nameOf = (id) => (id == hero() ? TEXT.heroNames[id] : null) || NPC[id]?.name || TEXT.heroNames[id] || id;
const clock = () =>
  String((shared.S.min / 60) | 0).padStart(2, '0') + ':' + String((shared.S.min % 60) | 0).padStart(2, '0');
const cast = () => [hero(), ...Object.keys(NPC).filter((id) => id != hero())];

const PAGES = [
  ['profile', 'Profile', 'people'],
  ['quests', 'Quests', 'map'],
  ['records', 'Records', 'learn'],
];

// Plaque with a coloured medal, its rank and a progress line.
function medal(title, rank, note, pct, tone) {
  const m = el('div', 'medal ' + tone);
  m.innerHTML =
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="rib" d="M19 34l-7 25 11-5 6 8 5-22zM45 34l7 25-11-5-6 8-5-22z"/>' +
    '<circle class="rim" cx="32" cy="27" r="23"/><circle class="core" cx="32" cy="27" r="17"/>' +
    '<path class="star" d="M32 15l3.500 8 8.500 1-6.500 5.500 2 8.500-7.500-4.500-7.500 4.500 2-8.500L20 24l8.500-1z"/></svg>';
  const bar = el('div', 'bar');
  const fill = el('i', 'xp');
  fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  bar.append(fill);
  m.append(el('strong', '', rank), el('span', 'what', title), bar, el('small', '', note));
  return m;
}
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
const pills = (list) => {
  const d = el('div', 'tags');
  list.forEach((t) => d.append(el('span', 'pill', t)));
  return d;
};

function idCard(id) {
  const me = id == hero(),
    c = el('div', 'idcard'),
    t = el('div', 'idtext'),
    xp = shared.S.xp,
    a = me ? 0 : shared.S.friend[id] || 0;
  const badge = el('div', 'lvl');
  badge.append(el('small', '', me ? 'LV' : 'BOND'), el('b', '', me ? 1 + ((xp / 100) | 0) : bondLv(a)));
  const bar = el('div', 'bar');
  const fill = el('i', 'xp');
  fill.style.width = (me ? xp % 100 : quizStats(id).pct) + '%';
  bar.append(fill);
  t.append(
    el('h3', '', nameOf(id)),
    el('div', 'sub', me ? (xp % 100) + ' / 100 XP to next level' : NPC[id].role + ' · ' + stage(a)),
    bar,
    pills(me ? ['Day ' + shared.S.day, clock(), '✦ ' + (shared.S.coins ?? 0) + ' coins'] : NPC[id].traits),
  );
  c.append(face(id, 'idpic'), badge, t);
  return c;
}

function profilePage(right, id) {
  const me = id == hero(),
    medals = el('div', 'medals');
  if (me) {
    const done = Object.keys(NPC).reduce((n, k) => n + quizStats(k).done, 0),
      total = Object.keys(NPC).reduce((n, k) => n + quizStats(k).total, 0),
      best = Math.max(0, ...Object.values(shared.S.friend || {})),
      jp = jpRank().r;
    medals.append(
      medal('Scholar', total ? Math.floor((done / total) * 100) + '%' : '0%', done + ' of ' + total + ' mastered', total ? (done / total) * 100 : 0, 'blue'),
      medal('Japanese', jp[1], jp[2] + ' · ' + jpMastered() + ' items', Math.min(100, jpMastered()), 'red'),
      medal('Friendship', stage(best), 'Best affection ' + signed(best), best, 'green'),
    );
    right.append(
      idCard(id),
      block('Current rank', medals),
      el('p', 'desc', TEXT.heroDesc[id] || NPC[id]?.desc || ''),
    );
    return;
  }
  const n = NPC[id],
    a = shared.S.friend[id] || 0,
    st = quizStats(id),
    talks = (CONVO[id] || []).filter((c) => !c.repair),
    seen = talks.filter((c) => (shared.S.convo[id] || {})[c.id]).length;
  medals.append(
    medal('Bond', 'Lv. ' + bondLv(a), 'Affection ' + signed(a), a, 'green'),
    medal('Mastery', st.pct + '%', st.done + ' of ' + st.total + ' questions', st.pct, 'blue'),
    medal('Stories', seen + '/' + talks.length, 'Topics shared', talks.length ? (seen / talks.length) * 100 : 0, 'red'),
  );
  right.append(
    idCard(id),
    block('Your bond', medals),
    el('p', 'desc', n.desc),
    el('p', 'quote', n.motto),
    block('Likes', pills(n.likes)),
    block('Dislikes', pills(n.dislikes)),
    block('Right now', rows([['Teaches', shared.learnLabel(id)], ['Where', PLACE[place(id)] || '—']])),
  );
}

function questPage(right) {
  const q = (title, body) => {
    const d = el('div', 'quest');
    d.append(iconEl('map'), block(title, body));
    return d;
  };
  right.append(
    q(TEXT.questName, el('div', 'qs', (shared.S.step >= GOAL.length - 1 ? '☑ ' : '➜ ') + GOAL[shared.S.step])),
    q('Stones of the Academy', shared.sqList()),
    q('Daily task', el('div', 'qs', (shared.S.sq.daily == shared.S.day ? '☑' : '☐') + ' Study geology with Sora (+20 XP)')),
  );
}

function recordPage(right) {
  right.append(
    block(
      'Academy records',
      rows([
        ['Total XP', shared.S.xp],
        ['Day', shared.S.day + ' · ' + clock()],
        ['Quizzes mastered', Object.keys(NPC).reduce((n, k) => n + quizStats(k).done, 0)],
        ['Japanese mastered', jpMastered()],
        ['Objects read', Object.keys(shared.S.read || {}).length + ' of ' + THINGS.filter((t) => t.pages).length],
        ['Coins', shared.S.coins ?? 0],
      ]),
    ),
    block('In your bag', el('p', 'desc', shared.inv())),
  );
}

function journal(tab = 'profile', who, back) {
  const ids = cast(),
    id = ids.includes(who) ? who : hero(),
    page = book(id == hero() ? 'journal' : 'people', 'journal');

  const rail = el('div', 'rail');
  for (const [key, label, art] of PAGES) {
    const b = el('button', key == tab ? 'on' : '');
    b.append(iconEl(art), el('span', '', label));
    b.onclick = () => journal(key, key == 'profile' ? id : undefined, back);
    rail.append(b);
  }

  const left = el('div', 'lpage'),
    frame = el('figure', 'portrait'),
    swap = el('button', 'swap');
  frame.append(el('figcaption', '', nameOf(id)), face(id, 'art'));
  swap.innerHTML = icon('switch') + '<span>Switch character</span>';
  swap.setAttribute('aria-label', 'Switch character');
  swap.onclick = () => journal('profile', ids[(ids.indexOf(id) + 1) % ids.length]);
  const actions = el('div', 'jactions');
  for (const [label, go] of [['Study Hall', () => shared.studyHall()], ['日本語', () => shared.japaneseHub()]]) {
    const b = el('button', '', label);
    b.onclick = go;
    actions.append(b);
  }
  left.append(frame, swap, actions);
  if (back) {
    const b = el('button', 'backtalk', '← Back to conversation');
    b.onclick = back;
    left.append(b);
  }

  const right = el('div', 'rpage');
  if (tab == 'quests') questPage(right);
  else if (tab == 'records') recordPage(right);
  else profilePage(right, id);
  page.append(rail, left, right);
  page.querySelector('.rail .on').focus({ preventScroll: true });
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
