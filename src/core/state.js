import { shared } from './shared.js';
import { START, PATH, HERO_SPOTS } from '../world/mapLayout.js';
import { NPCS } from '../data/npcs.js';
import { NPC, PLAYABLE_HEROES } from '../data/characters.js';

// Game engine: state, dialogue/menus, movement, drawing and input.
const $ = (id) => document.getElementById(id);
shared.$ = $;
export const cv = $('c');
export const g = cv.getContext('2d');
export const fresh = () => ({
  coins: 100,
  day: 1,
  min: 480,
  step: 0,
  xp: 0,
  x: START[0],
  y: START[1],
  mastery: {},
  friend: { arthur: 0, evelyn: 0, felix: 0, sora: 0, yuwanda: 0 },
  bag: {},
  learn: {},
  found: {},
  sq: { s: 0, got: {}, daily: 0 },
  talked: {},
  quiz: {},
  convo: {},
  jp: { box: {}, seen: {}, romaji: true, right: 0, total: 0, sessions: 0, xp: 0 },
});
shared.S = fresh();
shared.run = false;
shared.started = false;
let me = { dir: [0, 0], t: 0 };
shared.me = me;
shared.people = {};
shared.keys = {};
export let pics = {};
shared.last = 0;
shared.path = [];
shared.goal = null;
shared.mark = null;
shared.cam = { z: 1, cx: 0, cy: 0 };
export const place = (id) =>
  NPC[id].sch.reduce((p, e) => (shared.S.min / 60 >= e[0] ? e[1] : p), NPC[id].sch.at(-1)[1]);
export const spots = (p, id) =>
  p == 'hall'
    ? [PATH.hall[id]]
    : shared.ALT[p] && shared.ALT[p][id]
      ? [...PATH[p].slice(0, -1), shared.ALT[p][id]]
      : PATH[p];
export function reset() {
  shared.people = {};
  const hero = shared.S.hero || 'me';
  for (const id of PLAYABLE_HEROES) {
    if (id == hero || id == 'vermonte') continue;
    if (id == 'yuwanda') {
      shared.people[id] = shared.yuwandaSpawn(place(id));
      continue;
    }
    if (id == 'me') {
      const [x, y] = HERO_SPOTS.me;
      shared.people.me = { x, y, at: null, route: [], dir: [0, 0], t: 0 };
    } else shared.people[id] = shared.roamSpawn(id);
  }
  if (hero != 'vermonte') shared.people.vermonte = { ...NPCS.vermonte.spawn, i: 1, dir: [0, 0], t: 0 };
}
