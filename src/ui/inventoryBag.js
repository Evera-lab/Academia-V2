import { iconData } from './gameIcons.js';
import { shared } from '../core/shared.js';
import { NPC } from '../data/characters.js';
import { talk, mood } from '../characters/affectionAndTalk.js';
import { THINGS } from '../data/readableObjects.js';

shared.addItem = addItem;
shared.removeItem = removeItem;
shared.migrateSave = migrateSave;
shared.bag = bag;
shared.giftMenu = giftMenu;
shared.getInk = getInk;
shared.getFlower = getFlower;
shared.getSwatch = getSwatch;
shared.getBiscuits = getBiscuits;
shared.getPebble = getPebble;

// ===== Bag: stores quest items, samples, study badges and gifts =====
const BAG_SLOTS = 24;
export const ITEMS = {
  crest: {
    n: 'Academy Crest',
    t: 'quest',
    d: 'Awarded for finishing “A Welcome to the Academia”. It hums faintly when you walk past the old globe.',
  },
  borrow_card: {
    n: 'Borrowing Card',
    t: 'quest',
    d: 'Old dates, and one written today, all in the same hand.',
  },
  granite: {
    n: 'Granite chip',
    t: 'sample',
    d: 'A speckled grey chip from the west library. Cooled slowly underground.',
  },
  quartz: {
    n: 'Quartz crystal',
    t: 'sample',
    d: 'A six-sided glassy crystal found in the east classroom.',
  },
  limestone: {
    n: 'Fossil limestone',
    t: 'sample',
    d: 'Built from ancient shells. A drop of weak acid makes it fizz.',
  },
  geode: {
    n: 'Sora’s Geode',
    t: 'quest',
    d: 'A gift from Sora. Crack it open and the inside glitters purple.',
  },
  ink: {
    n: 'Starlight Ink',
    t: 'gift',
    d: 'Ink that shimmers like the night sky. Writers and note-takers adore it.',
    love: ['evelyn', 'arthur'],
  },
  flower: {
    n: 'Moon Blossom',
    t: 'gift',
    d: 'A pale flower that opens in lamplight. It smells faintly of rain.',
    love: ['felix', 'yuwanda'],
  },
  swatch: {
    n: 'Linen Swatch Fan',
    t: 'gift',
    d: 'A fan of fabric samples: indigo, cream, terracotta, sage. A designer’s treasure.',
    love: ['yuwanda'],
  },
  biscuits: {
    n: 'Honey Biscuits',
    t: 'gift',
    d: 'Still warm. Somebody left them on a classroom desk.',
    love: ['arthur', 'felix'],
  },
  pebble: {
    n: 'Glow Pebble',
    t: 'gift',
    d: 'A smooth stone that glows teal when it’s dark. Rock lovers will be jealous.',
    love: ['sora'],
  },
  b_math: {
    n: 'Abacus Charm',
    t: 'study',
    d: 'Mastery charm from Arthur. You finished every Mathematics lesson.',
  },
  b_english: {
    n: 'Silver Quill',
    t: 'study',
    d: 'Mastery charm from Evelyn. You finished every English lesson.',
  },
  b_japan: {
    n: 'Paper Crane',
    t: 'study',
    d: 'Folded by Evelyn after you mastered your first 10 Japanese items.',
  },
  b_science: {
    n: 'Lucky Beaker',
    t: 'study',
    d: 'Mastery charm from Felix. You finished every Science lesson. (It has not exploded. Yet.)',
  },
  b_geology: {
    n: 'Hammer Pin',
    t: 'study',
    d: 'Mastery charm from Sora. You finished every Geology lesson.',
  },
  b_design: {
    n: 'Swatch Medal',
    t: 'study',
    d: 'Mastery charm from Yuwanda. You finished every Interior Design lesson.',
  },
  b_arch: {
    n: 'Brass Compass',
    t: 'study',
    d: 'Mastery charm from Aressaga. You finished every Architecture lesson.',
  },
};
// 'crest' is already the menu shield, so the bag item has its own name.
export const iconUrl = (id) => iconData(id == 'crest' ? 'i_crest' : id == 'borrow_card' ? 'scroll' : id);
const bagOf = () => shared.S.bag || (shared.S.bag = {});
export const bagCount = (id) => bagOf()[id] || 0;
const bagFull = (id) =>
  !bagCount(id) && Object.keys(bagOf()).filter((k) => bagOf()[k] > 0).length >= BAG_SLOTS;
export function toast(t, ic) {
  let e = shared.$('toast');
  if (!e) {
    e = shared.el('div');
    e.id = 'toast';
    shared.$('game').append(e);
  }
  e.innerHTML = '';
  if (ic) {
    const i = new Image();
    i.src = iconUrl(ic);
    e.append(i);
  }
  e.append(document.createTextNode(t));
  e.className = 'on';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.className = ''), 2400);
}
function addItem(id, n = 1) {
  if (!ITEMS[id] || bagFull(id)) return false;
  bagOf()[id] = bagCount(id) + n;
  toast('+ ' + ITEMS[id].n + ' added to Bag', id);
  return true;
}
function removeItem(id, n = 1) {
  const b = bagOf();
  if (!b[id]) return;
  b[id] -= n;
  if (b[id] <= 0) delete b[id];
}
const giftables = () =>
  Object.keys(bagOf()).filter((k) => ITEMS[k] && ITEMS[k].t == 'gift' && bagOf()[k] > 0);
shared.giftables = giftables;
shared.inv = () => {
  const l = Object.keys(bagOf())
    .filter((k) => ITEMS[k] && bagOf()[k] > 0)
    .map((k) => ITEMS[k].n + (bagOf()[k] > 1 ? ' ×' + bagOf()[k] : ''));
  return l.join(', ') || 'empty';
};
function migrateSave() {
  shared.S.bag = shared.S.bag || {};
  shared.S.learn = shared.S.learn || {};
  shared.S.found = shared.S.found || {};
  shared.S.friend.yuwanda = shared.S.friend.yuwanda || 0;
  shared.S.friend.vermonte = shared.S.friend.vermonte || 0;
  if (!shared.S.bagInit) {
    shared.S.bagInit = 1;
    if (shared.S.step >= 4) shared.S.bag.crest = 1;
    Object.keys((shared.S.sq || {}).got || {}).forEach((k) => (shared.S.bag[k] = 1));
    if (shared.S.sq && shared.S.sq.s >= 6) {
      ['granite', 'quartz', 'limestone'].forEach((k) => delete shared.S.bag[k]);
      shared.S.bag.geode = 1;
    }
  }
}
shared.BAGTAB = 'all';
shared.BAGSEL = null;
const BAGTABS = [
  ['all', 'All'],
  ['quest', 'Quest'],
  ['sample', 'Samples'],
  ['study', 'Charms'],
  ['gift', 'Gifts'],
];
function bag(tab, sel) {
  if (tab != null) shared.BAGTAB = tab;
  if (sel !== undefined) shared.BAGSEL = sel;
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.$('modal').classList.remove('talk');
  const b = shared.$('box');
  b.innerHTML = '';
  b.className = 'bag sheetbag';
  const all = Object.keys(bagOf()).filter((k) => ITEMS[k] && bagOf()[k] > 0),
    list = all.filter((k) => shared.BAGTAB == 'all' || ITEMS[k].t == shared.BAGTAB);
  if (shared.BAGSEL && !list.includes(shared.BAGSEL)) shared.BAGSEL = null;
  const h = shared.el('h2', '', 'Bag');
  h.append(shared.el('span', 'cap', all.length + ' / ' + BAG_SLOTS + ' slots'));
  b.append(h);
  const tabs = shared.el('div', 'bagtabs');
  BAGTABS.forEach(([k, l]) => {
    const t = shared.el('button', shared.BAGTAB == k ? 'on' : '', l);
    t.onclick = () => bag(k, null);
    tabs.append(t);
  });
  b.append(tabs);
  const grid = shared.el('div', 'bgrid');
  for (let i = 0; i < BAG_SLOTS; i++) {
    const k = list[i],
      s = shared.el('div', 'slot' + (k && k == shared.BAGSEL ? ' sel' : '') + (k ? ' full' : ''));
    if (k) {
      const im = new Image();
      im.src = iconUrl(k);
      im.alt = ITEMS[k].n;
      s.append(im);
      if (bagOf()[k] > 1) s.append(shared.el('i', '', bagOf()[k]));
      s.onclick = () => bag(null, k);
      s.title = ITEMS[k].n;
    }
    grid.append(s);
  }
  b.append(grid);
  const d = shared.el('div', 'bdet');
  if (shared.BAGSEL) {
    const it = ITEMS[shared.BAGSEL];
    d.append(
      shared.el(
        'div',
        'stg big',
        it.n + (bagOf()[shared.BAGSEL] > 1 ? '  ×' + bagOf()[shared.BAGSEL] : ''),
      ),
      shared.el(
        'div',
        'sub',
        { quest: 'Quest item', sample: 'Rock sample', study: 'Study charm', gift: 'Gift' }[it.t],
      ),
      shared.el('p', 'desc', it.d),
    );
    if (it.love)
      d.append(
        shared.el(
          'div',
          'sub',
          'Loved by: ' +
            it.love.map((x) => NPC[x].name).join(', ') +
            '. Give gifts from a character’s talk menu.',
        ),
      );
  } else
    d.append(
      shared.el(
        'div',
        'sub',
        all.length
          ? 'Select an item to read about it.'
          : 'Your bag is empty. Look for ✦ around the academy, and finish lessons to earn charms.',
      ),
    );
  b.append(d);
  const c = shared.el('button', '', 'Close');
  c.onclick = shared.resume;
  b.append(c);
  const inv = shared.el('div', 'hbag');
  inv.append(...b.childNodes);
  b.append(shared.heroCard(), inv);
  shared.$('modal').hidden = false;
  b.scrollTop = 0;
}
// ---- gifts
function giftMenu(id) {
  const n = NPC[id],
    g = giftables();
  if (!g.length)
    return shared.show(
      n.name,
      'You don’t have anything to give right now. Look for ✦ around the academy.',
      [['Back', () => talk(id)]],
      shared.pf(id),
    );
  shared.show(
    n.name,
    'Oh? Do you have something for me?',
    [
      ...g.map((k) => [
        ITEMS[k].n + (bagOf()[k] > 1 ? ' ×' + bagOf()[k] : ''),
        () => giveGift(id, k),
      ]),
      ['Back', () => talk(id)],
    ],
    shared.pf(id),
  );
}
function giveGift(id, k) {
  const n = NPC[id],
    loved = (ITEMS[k].love || []).includes(id);
  removeItem(k);
  const m = mood(id, loved ? 6 : 2);
  shared.S.xp += loved ? 6 : 2;
  if (id == 'yuwanda') shared.yface(loved ? 'loving' : 'happy');
  if (id == 'evelyn') shared.eface(loved ? 'love' : 'surprised');
  shared.show(
    n.name,
    (loved
      ? 'This is exactly what I wanted! Thank you so much.'
      : 'Oh, how thoughtful. Thank you.') + (m ? '\n\n' + m : ''),
    [['Continue', () => talk(id)]],
    shared.pf(id),
  );
}
// ---- things to find around the academy
function collect(id, txt) {
  shared.S.found[id] = 1;
  const ok = addItem(id);
  shared.S.xp += 3;
  shared.show(ITEMS[id].n, txt + '\n\n' + (ok ? 'Added to your Bag.' : 'Your bag is full!'), [
    ['Open Bag', () => bag('all', id)],
    ['Keep exploring', shared.resume],
  ]);
}
function getInk() {
  collect('ink', 'A little bottle of ink sits beside the books. It shimmers like the night sky.');
}
function getFlower() {
  collect('flower', 'A pale flower is blooming between the study tables.');
}
function getSwatch() {
  collect(
    'swatch',
    'Someone left a fan of fabric samples on the nook’s shelf: indigo, cream, terracotta and sage.',
  );
}
function getBiscuits() {
  collect('biscuits', 'A plate of honey biscuits is waiting on a desk. They’re still warm.');
}
function getPebble() {
  collect('pebble', 'A smooth pebble near the compass floor glows a soft teal.');
}
THINGS.push(
  {
    n: 'Starlight Ink',
    x: 548,
    y: 372,
    verb: 'Collect: ',
    action: 'getInk',
    when: () => !shared.S.found.ink,
  },
  {
    n: 'Moon Blossom',
    x: 1120,
    y: 746,
    verb: 'Collect: ',
    action: 'getFlower',
    when: () => !shared.S.found.flower,
  },
  {
    n: 'Linen Swatch Fan',
    x: 588,
    y: 748,
    verb: 'Collect: ',
    action: 'getSwatch',
    when: () => !shared.S.found.swatch,
  },
  {
    n: 'Honey Biscuits',
    x: 1600,
    y: 446,
    verb: 'Collect: ',
    action: 'getBiscuits',
    when: () => !shared.S.found.biscuits,
  },
  {
    n: 'Glow Pebble',
    x: 905,
    y: 520,
    verb: 'Collect: ',
    action: 'getPebble',
    when: () => !shared.S.found.pebble,
  },
);
shared.$('bb').onclick = () => {
  if (!shared.run) return;
  shared.WHO = null;
  bag();
};
