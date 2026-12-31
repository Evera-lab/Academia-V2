// What each character is doing: talking, walking, looking, sitting, reading, studying, playing or idle.
import { shared } from '../core/shared.js';
import { NPCS } from '../data/npcs.js';

const LOOK_RADIUS = 130;
// What people do at a place, keyed by schedule name. A character's `activities` entry overrides it.
export const PLACE_ACTIVITY = {
  library: 'studying',
  libraryDesk: 'reading',
  lounge: 'sitting',
  forestPlants: 'studying',
  forestRocks: 'studying',
  tunnelRocks: 'studying',
};

export const toward = (p) => {
  const dx = shared.S.x - p.x,
    dy = shared.S.y - p.y;
  return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front';
};

function decide(p, cfg) {
  if (p.cool > 0) return 'talking';
  if (p.play) return 'playing';
  if (p.dir[0] || p.dir[1]) return 'walking';
  if (cfg.behavior == 'patrol' && p.wait > 0 && p.stops % 2) return 'reading';
  const settled = p.home && Math.hypot(p.home.x - p.x, p.home.y - p.y) <= 6,
    activity = cfg.behavior != 'wander' && settled && (p.activity || cfg.activities?.[p.at] || PLACE_ACTIVITY[p.at]);
  if (activity) return activity;
  const close =
    (shared.S.area || 'hall') == (p.area || 'hall') &&
    Math.hypot(p.x - shared.S.x, p.y - shared.S.y) < LOOK_RADIUS;
  return close ? 'looking' : 'idle';
}

export function stepBehavior() {
  for (const [id, p] of Object.entries(shared.people)) {
    const cfg = NPCS[id];
    if (!cfg || p.at === null) continue;
    p.state = decide(p, cfg);
    if (p.state == 'looking') p.face = toward(p);
    else if (p.state != 'talking') delete p.face;
  }
}
