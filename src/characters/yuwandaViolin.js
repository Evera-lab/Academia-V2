import { NPCS } from '../data/npcs.js';
import { shared } from '../core/shared.js';
import { PATH, HUB, PLACE } from '../world/mapLayout.js';
import { place, spots } from '../core/state.js';

shared.yuwandaStep = yuwandaStep;
shared.yuwandaSpawn = yuwandaSpawn;
shared.yuwandaDue = () => place('yuwanda');

// Midday event: Yuwanda walks from the Academy to the Ancient Tree and plays the violin there.
// The hours are set in NPC.yuwanda.sch (yuwanda.js): the schedule entry named 'tree'.
PLACE.tree = 'Ancient Forest, under the Ancient Tree';
const SPEED = NPCS.yuwanda.speed;

// The way from the hall to the tree, map by map. A change of map is a doorway.
const TRIP = [
  ['hall', HUB[0], HUB[1]],
  ['hall', 838, 885],
  ['town', 850, 360],
  ['town', 850, 460],
  ['town', 535, 460],
  ['town', 521, 120],
  ['tunnel', 420, 690],
  ['tunnel', 400, 400],
  ['tunnel', 400, 110],
  ['forest', 821, 899],
  ['forest', 575, 815],
  ['forest', 555, 775],
  ['forest', 575, 695],
  ['forest', 645, 655],
  ['forest', 625, 565],
  ['forest', 585, 495],
  ['forest', 585, 465],
  ['forest', 655, 325],
  ['forest', 715, 295],
  ['forest', 765, 295],
  ['forest', 900, 435],
];
// A step is [map, x, y, index in TRIP]; index -1 marks the normal routes inside the hall.
const trip = TRIP.map((s, i) => [...s, i]);
const inHall = (points) => points.map(([x, y]) => ['hall', x, y, -1]);

function yuwandaSpawn(at) {
  const end = at == 'tree' ? TRIP.at(-1) : ['hall', ...spots(at, 'yuwanda').at(-1)];
  return {
    area: end[0],
    x: end[1],
    y: end[2],
    at,
    ti: at == 'tree' ? TRIP.length - 1 : -1,
    route: [],
    dir: [0, 0],
    t: 0,
    play: at == 'tree',
  };
}

function yuwandaStep(dt) {
  const p = shared.people.yuwanda;
  if (!p) return;
  const to = place('yuwanda');
  // Stay at the tree until the player's song is over.
  if (to != p.at && !(p.play && shared.songHolds())) {
    // Start from wherever she is now, even halfway through the trip.
    const back = p.ti >= 0 ? trip.slice(0, p.ti + 1).reverse() : null;
    // (PATH has no entry for the hall or the tree.)
    const leaveSpot = () => inHall([...(PATH[p.at] || [])].reverse());
    if (to == 'tree') p.route = p.ti >= 0 ? trip.slice(p.ti + 1) : [...leaveSpot(), ...trip];
    else if (back) p.route = [...back, ...inHall(spots(to, 'yuwanda'))];
    else p.route = [...leaveSpot(), ...inHall([HUB, ...spots(to, 'yuwanda')])];
    p.at = to;
  }
  p.dir = [0, 0];
  const w = p.route[0];
  // She waits while the player stands next to her, so they can talk.
  const held = p.area == (shared.S.area || 'hall') && Math.hypot(p.x - shared.S.x, p.y - shared.S.y) <= 60;
  if (w && w[0] != p.area) {
    [p.area, p.x, p.y, p.ti] = w;
    p.route.shift();
  } else if (w && !held) {
    const ex = w[1] - p.x,
      ey = w[2] - p.y,
      d = Math.hypot(ex, ey),
      s = SPEED * dt;
    if (d <= s) {
      p.x = w[1];
      p.y = w[2];
      p.ti = w[3];
      p.route.shift();
    } else {
      p.x += (ex / d) * s;
      p.y += (ey / d) * s;
      p.dir = Math.abs(ex) > Math.abs(ey) ? [Math.sign(ex), 0] : [0, Math.sign(ey)];
    }
  }
  p.play = p.at == 'tree' && !p.route.length;
  p.t = p.dir[0] || p.dir[1] ? p.t + dt * 8 : 0;
}
