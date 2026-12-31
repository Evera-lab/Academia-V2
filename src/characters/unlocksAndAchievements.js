import { shared } from '../core/shared.js';
import { NPC, PLAYABLE_HEROES } from '../data/characters.js';
import { begin, save } from '../core/saveAndStart.js';
import { fresh, reset, pics } from '../core/state.js';
import { TEXT } from '../data/uiText.js';
import { setArea } from '../world/townAndTravel.js';
import { panel } from '../ui/characterPanels.js';

shared.choose = choose;
shared.pause = pause;

// Relationship-based character unlocks and achievement menu.
const AFFECTION_TO_PLAY = 40; // Friend stage
function canPlayAs(id) {
  if (id === 'me') return true;
  if (id === 'aressaga') return (shared.S.step || 0) >= 4;
  return !!NPC[id] && (shared.S.friend?.[id] || 0) >= AFFECTION_TO_PLAY;
}
function unlockReason(id) {
  if (id === 'aressaga') return 'Complete “A Welcome to the Academia” to unlock Aressaga.';
  if (id === 'me') return 'Available from the beginning.';
  return (
    'Reach Friend (40 affection) with ' +
    (NPC[id]?.name || id) +
    '. Current affection: ' +
    (shared.S.friend?.[id] || 0) +
    '/40.'
  );
}
function choose() {
  shared.show(
    'Choose your perspective',
    'Your story begins as the new student. Other perspectives unlock as your relationships grow.',
    [
      ['Start as New Student', () => begin({ ...fresh(), hero: 'me' })],
      ['Back', shared.menu],
    ],
  );
  const box = shared.$('box');
  box.className = 'hero-pick';
}
function switchCharacter() {
  const ids = PLAYABLE_HEROES.filter((id) => canPlayAs(id));
  shared.show(
    'Change perspective',
    'Unlocked characters are available to play. Build stronger bonds to unlock more perspectives.',
    [
      ...ids.map((id) => [
        TEXT.heroNames[id] || NPC[id]?.name || id,
        () => {
          shared.S.hero = id;
          saveSilent();
          setArea(shared.S.area || 'hall');
          reset();
          shared.resume();
        },
      ]),
      ['Back', shared.pause],
    ],
  );
  const box = shared.$('box');
  box.className = 'hero-pick';
  [...box.querySelectorAll('button')].slice(0, ids.length).forEach((b, i) => {
    const id = ids[i],
      im = new Image();
    im.src = pics[id].portrait.toDataURL();
    im.alt = '';
    b.textContent = '';
    b.append(im, shared.el('span', '', TEXT.heroNames[id] || NPC[id]?.name || id));
  });
}
function saveSilent() {
  try {
    localStorage.setItem('academia', JSON.stringify(shared.S));
  } catch (e) {}
}
shared.achievementList = () => achievements(true);
function achievements(listOnly) {
  const friendVals = Object.values(shared.S.friend || {}),
    best = friendVals.length ? Math.max(...friendVals) : 0;
  const totalChats = Object.keys(shared.S.talked || {}).length;
  const readCount = Object.keys(shared.S.read || {}).length;
  const quizDone = Object.values(shared.S.quiz || {}).reduce(
    (n, q) => n + Object.keys(q || {}).length,
    0,
  );
  const jpXp = shared.S.jp?.xp || 0;
  const defs = [
    [
      'first_day',
      '🌱',
      'A New Beginning',
      'Start your journey at the Academia.',
      () => !!shared.S.hero || shared.S.day > 0,
    ],
    [
      'first_meeting',
      '💬',
      'First Impressions',
      'Talk to your first academy character.',
      () => totalChats >= 1,
    ],
    [
      'first_bond',
      '♥',
      'A Growing Bond',
      'Reach Acquaintance (20 affection) with anyone.',
      () => best >= 20,
    ],
    [
      'friend',
      '🤝',
      'A True Friend',
      'Reach Friend (40 affection) and unlock a character perspective.',
      () => best >= 40,
    ],
    [
      'close_friend',
      '💗',
      'Closer Than Before',
      'Reach Close Friend (60 affection) with anyone.',
      () => best >= 60,
    ],
    [
      'deep_bond',
      '💎',
      'A Lasting Connection',
      'Reach Best Friend (80 affection) with anyone.',
      () => best >= 80,
    ],
    [
      'welcome',
      '🏅',
      'Welcome to the Academia',
      'Complete the welcome quest.',
      () => (shared.S.step || 0) >= 4,
    ],
    [
      'reader',
      '📖',
      'Curious Mind',
      'Read five objects or books around the academy.',
      () => readCount >= 5,
    ],
    [
      'scholar',
      '🧠',
      'Knowledge Seeker',
      'Answer ten study or quiz questions.',
      () => quizDone >= 10,
    ],
    ['language', 'あ', '言葉のたび', 'Earn 50 Japanese study XP.', () => jpXp >= 50],
    [
      'architect',
      '📐',
      'Architectural Eye',
      'Unlock Aressaga’s perspective by completing the welcome quest.',
      () => (shared.S.step || 0) >= 4,
    ],
  ];
  if (listOnly === true) return defs.map((a) => [a[2], !!a[4]()]);
  const got = defs.filter((a) => a[4]()).length;
  panel(
    'Achievements',
    (b) => {
      b.append(
        shared.el(
          'p',
          'sub',
          got +
            ' of ' +
            defs.length +
            ' achievements unlocked · Complete activities and build relationships to collect them.',
        ),
      );
      const stat = shared.el('div', 'stg', 'Relationship progress');
      b.append(
        stat,
        shared.meter(Math.min(100, best), 'acc'),
        shared.el('p', 'sub', 'Highest affection: ' + best + ' / 100'),
      );
      defs.forEach((a) => {
        const ok = a[4](),
          c = shared.el('div', 'ach-card' + (ok ? '' : ' locked')),
          ic = shared.el('div', 'ach-icon', a[1]),
          body = shared.el('div'),
          name = shared.el('strong', '', a[2]),
          desc = shared.el('div', 'sub', a[3]),
          status = shared.el('span', 'ach-status', ok ? 'UNLOCKED' : 'LOCKED');
        body.append(name, desc);
        c.append(ic, body, status);
        b.append(c);
      });
    },
    [
      ['Back', shared.pause],
      ['Close', shared.resume],
    ],
  );
}
function pause() {
  shared.show('Paused', '', [
    ['Resume', shared.resume],
    ['Achievements', achievements],
    ['Memories', () => shared.memories()],
    ['Archive Event', () => shared.eventArchive()],
    ['Controls: ' + shared.controlsName(), shared.controlsMenu],
    ['Change Character', switchCharacter],
    ['Save', save],
    ['Main Menu', shared.menu],
  ]);
}
