import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { WALK, SOLID } from './mapLayout.js';
import { THINGS } from '../data/readableObjects.js';

shared.goTown = goTown;
shared.goHall = goHall;

// Outdoor town: second map, its walkable areas, and the fade transition.
IMG.town = 'assets/maps/town/town.jpg';
export const AREAS = {
  hall: { walk: WALK.slice(), solid: SOLID.slice() },
  town: {
    walk: [
      [294, 377, 1026, 156],
      [150, 464, 333, 122],
      [477, 156, 116, 232],
      [804, 307, 98, 81],
      [488, 527, 277, 52],
      [765, 527, 499, 168],
      [793, 684, 111, 257],
      [1264, 464, 266, 110],
      [1196, 162, 61, 232],
    ],
    solid: [
      [599, 348, 194, 87],
      [915, 330, 111, 52],
      [1037, 377, 266, 168],
      [150, 382, 283, 156],
      [1442, 440, 144, 133],
      [710, 533, 116, 116],
      [383, 539, 333, 116],
      [909, 649, 266, 52],
      [1320, 348, 266, 87],
      [294, 267, 189, 110],
    ],
  },
};
THINGS.push(
  { n: 'Outdoor town', x: 835, y: 870, r: 70, action: 'goTown', verb: 'Go out to: ' },
  { n: 'the Academy', x: 850, y: 348, r: 60, area: 'town', action: 'goHall', verb: 'Enter ' },
);
const inTown = () => shared.S.area == 'town';
shared.inTown = inTown;
export const folk = () =>
  Object.fromEntries(
    Object.entries(shared.people).filter(
      ([id, p]) => (shared.S.area || 'hall') == (p.area || (id == 'vermonte' ? 'town' : 'hall')),
    ),
  );
export const areaSize = (a) => [
  a == 'tunnel' ? 806 : a == 'witch' ? 2560 : a == 'lower' ? 2160 : shared.rooms[a] ? shared.rooms[a].w : a == 'dorm' ? 2341 : 1672,
  a == 'tunnel' ? 768 : a == 'witch' || a == 'lower' ? 1440 : shared.rooms[a] ? shared.rooms[a].h : a == 'dorm' ? 1317 : 941,
];
export function setArea(a) {
  shared.S.area = a;
  [shared.MW, shared.MH] = areaSize(a);
  shared.GW = Math.ceil(shared.MW / 10);
  shared.GH = Math.ceil(shared.MH / 10);
  WALK.splice(0, WALK.length, ...AREAS[a].walk);
  SOLID.splice(0, SOLID.length, ...AREAS[a].solid);
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.keys = {};
}
export function travel(a, x, y, dir) {
  const f = shared.$('fade');
  shared.run = false;
  shared.path = [];
  shared.goal = null;
  shared.keys = {};
  f.classList.add('on');
  setTimeout(() => {
    setArea(a);
    shared.S.x = x;
    shared.S.y = y;
    shared.me.dir = [0, 0];
    f.textContent =
      {
        lower: 'Lower Town',
        dorm: 'Dorm',
        cottage: 'Lower Town Cottage',
        house: 'Lower Town House',
        town: 'Academy Town',
        library: 'The Library',
        tunnel: 'The Forest Tunnel',
        forest: 'The Ancient Forest',
        witch: 'Witch Hunt',
        witchHouse: "The Witch's House",
        bar: 'Lower Town Bar',
        courtyard: 'Academy Hall',
        rote: 'Rote Island',
      }[a] || 'The Academy';
    setTimeout(() => {
      f.classList.remove('on');
      shared.run = true;
    }, 500);
  }, 450);
}
function goTown() {
  travel('town', 850, 415);
}
function goHall() {
  travel('hall', 835, 800);
}
