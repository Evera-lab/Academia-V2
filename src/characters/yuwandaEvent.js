import { shared } from '../core/shared.js';
import { pics, place, spots } from '../core/state.js';
import { NPC } from '../data/characters.js';
import { THINGS } from '../data/readableObjects.js';
import { mood } from './affectionAndTalk.js';

// Daily afternoon vignette: Yuwanda leaves the Academy and walks to the
// Ancient Tree in the existing Ancient Forest map to play her violin.
const START_MINUTE = 11 * 60 + 30;
const LAST_START_MINUTE = 14 * 60 + 30;
const END_MINUTE = 17 * 60;
const TREE_SPOT = [1005, 525];
const SPEED = 94;

const FOREST_ROUTE = [
  [805, 875],
  [725, 875],
  [715, 865],
  [695, 865],
  [685, 855],
  [665, 855],
  [655, 845],
  [635, 845],
  [625, 835],
  [615, 835],
  [595, 815],
  [575, 815],
  [555, 795],
  [555, 765],
  [565, 755],
  [565, 705],
  [575, 705],
  [605, 675],
  [625, 675],
  [645, 655],
  [645, 585],
  [605, 545],
  [605, 525],
  [585, 505],
  [585, 465],
  [595, 455],
  [595, 445],
  [635, 405],
  [635, 345],
  [655, 325],
  [675, 325],
  [685, 315],
  [685, 305],
  [695, 305],
  [705, 295],
  [765, 295],
  [815, 345],
  [815, 355],
  [975, 515],
  [985, 515],
  [995, 525],
  TREE_SPOT,
];

const createEvent = () => ({
  active: false,
  phase: 'idle',
  area: 'hall',
  x: 0,
  y: 0,
  dir: [0, 0],
  t: 0,
  route: [],
});
shared.yuwandaEvent = createEvent();
shared.resetYuwandaEvent = () => {
  shared.yuwandaEvent = createEvent();
};

const hallRouteFrom = (x, y) =>
  x < 650
    ? [
        [600, 710],
        [700, 720],
        [840, 730],
        [840, 860],
      ]
    : [
        [Math.max(1050, x - 240), Math.min(455, y + 8)],
        [1020, 500],
        [940, 600],
        [840, 700],
        [840, 860],
      ];

function beginJourney() {
  const e = shared.yuwandaEvent;
  const person = shared.people.yuwanda;
  const start = person ? [person.x, person.y] : [450, 690];
  e.active = true;
  e.phase = 'walking';
  e.area = 'hall';
  e.x = start[0];
  e.y = start[1];
  e.dir = [0, 0];
  e.t = 0;
  e.route = hallRouteFrom(e.x, e.y);
}

function enterStage(area, x, y, route) {
  const e = shared.yuwandaEvent;
  e.area = area;
  e.x = x;
  e.y = y;
  e.dir = [0, 0];
  e.t = 0;
  e.route = route.map((point) => point.slice());
  e.phase = 'walking';
}

function arriveAtTree() {
  const e = shared.yuwandaEvent;
  e.area = 'forest';
  e.x = TREE_SPOT[0];
  e.y = TREE_SPOT[1];
  e.dir = [0, 0];
  e.t = 0;
  e.route = [];
  e.phase = 'playing';
}

function finishJourney() {
  const e = shared.yuwandaEvent;
  e.active = false;
  e.phase = 'done';
  shared.S.yuwandaViolinDay = shared.S.day;
  const person = shared.people.yuwanda;
  if (person) {
    const nextPlace = place('yuwanda');
    const nextSpot = spots(nextPlace, 'yuwanda').at(-1);
    person.x = nextSpot[0];
    person.y = nextSpot[1];
    person.at = nextPlace;
    person.route = [];
    person.dir = [0, 0];
    person.t = 0;
  }
}

function nextStage() {
  const e = shared.yuwandaEvent;
  if (e.area == 'hall') {
    enterStage('town', 850, 415, [
      [760, 425],
      [650, 425],
      [540, 425],
      [520, 345],
      [520, 250],
      [520, 170],
      [521, 118],
    ]);
  } else if (e.area == 'town') {
    enterStage('tunnel', 420, 653, [
      [420, 560],
      [420, 450],
      [420, 350],
      [420, 250],
      [400, 160],
      [400, 115],
    ]);
  } else if (e.area == 'tunnel') {
    enterStage('forest', 821, 899, FOREST_ROUTE);
  } else {
    arriveAtTree();
  }
}

function updateWalking(e, dt) {
  let remaining = SPEED * dt;
  while (remaining > 0 && e.route.length) {
    const target = e.route[0];
    const dx = target[0] - e.x;
    const dy = target[1] - e.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= remaining || distance < 0.01) {
      e.x = target[0];
      e.y = target[1];
      e.route.shift();
      remaining -= distance;
      e.dir = [0, 0];
    } else {
      e.x += (dx / distance) * remaining;
      e.y += (dy / distance) * remaining;
      e.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      remaining = 0;
    }
  }
  if (e.dir[0] || e.dir[1]) e.t += dt * 8;
  else e.t = 0;
  if (!e.route.length) nextStage();
}

shared.updateYuwandaEvent = (dt) => {
  const e = shared.yuwandaEvent;
  const now = shared.S.min;
  if (!e.active) {
    if (
      now >= START_MINUTE &&
      now < LAST_START_MINUTE &&
      shared.S.yuwandaViolinDay != shared.S.day
    )
      beginJourney();
    return;
  }
  if (now >= END_MINUTE || e.phase == 'done') {
    finishJourney();
    return;
  }
  if (e.phase == 'walking') updateWalking(e, dt);
};

// Only appears as an interactable object after Yuwanda has reached the tree.
THINGS.push({
  n: 'Yuwanda’s violin performance',
  x: TREE_SPOT[0],
  y: TREE_SPOT[1],
  r: 92,
  area: 'forest',
  when: () => shared.yuwandaEvent?.active && shared.yuwandaEvent.phase == 'playing',
  action: 'yuwandaViolinMoment',
  verb: 'Listen to ',
});

shared.yuwandaViolinMoment = () => {
  const e = shared.yuwandaEvent;
  if (!e?.active || e.phase != 'playing') return shared.resume();
  const affection = shared.S.friend.yuwanda || 0;
  if (shared.yuwandaMood) shared.yuwandaMood(affection >= 45 ? 'loving' : 'happy');
  shared.show(
    'A Melody Beneath the Ancient Tree',
    'Yuwanda stands beneath the old tree, her violin resting against her shoulder. A gentle melody drifts through the grove. When she notices you, she lowers the bow with a small, surprised smile.\n\n“I come here when the academy feels a little too busy. The tree has stood here for so long… somehow, it makes every unfinished thought feel quieter.”',
    [
      [
        'That was beautiful. I could listen all afternoon.',
        () => respondToPerformance('loving', 5, 'Her expression softens. “Thank you. I think I would like that… having someone to share the music with.”'),
      ],
      [
        'I didn’t know you played the violin.',
        () => respondToPerformance('shy', 4, 'Yuwanda glances down at her violin. “There are still a few things about me you haven’t discovered.”'),
      ],
      [
        'May I stay here and listen for a while?',
        () => respondToPerformance('happy', 3, '“Of course,” she replies, shifting slightly to make room beside her. The melody begins again, softer this time.'),
      ],
      ['Leave her to her music', shared.resume],
    ],
    shared.pf('yuwanda'),
  );
};

function respondToPerformance(expression, points, line) {
  const firstVisit = shared.S.yuwandaViolinTalkDay != shared.S.day;
  if (firstVisit) {
    shared.S.yuwandaViolinTalkDay = shared.S.day;
    mood('yuwanda', points);
    shared.S.xp += 5;
  }
  if (shared.yuwandaMood) shared.yuwandaMood(expression);
  shared.show(
    'Yuwanda',
    line + (firstVisit ? '\n\n♥ Yuwanda +' + points + ' · +5 XP' : '\n\nYuwanda smiles and returns to her music.'),
    [['Continue', shared.resume]],
    shared.pf('yuwanda'),
  );
}
