import { shared } from '../core/shared.js';
import { NPC } from '../data/characters.js';
import { plan } from '../npc/travel.js';
import { NPCS } from '../data/npcs.js';
import { PLACE } from './mapLayout.js';
import { spots } from '../core/state.js';

// Where each character spends the day. Schedules are [hour, place].
// Academics stay on campus, in town, or doing fieldwork; nobody is sent to Witch Hunt.
const SPOTS = {
  library: ['library', 700, 560, 'The Library'],
  libraryDesk: ['library', 975, 560, 'The Library, reading desks'],
  townSquare: ['town', 720, 490, 'Outdoor Town square'],
  townEast: ['town', 1000, 600, 'Outdoor Town, east street'],
  forestPlants: ['forest', 690, 870, 'Ancient Forest, by the pond'],
  forestRocks: ['forest', 1100, 690, 'Ancient Forest, rock survey'],
  tunnelRocks: ['tunnel', 420, 390, 'The Forest Tunnel'],
  lowerStreet: ['lower', 760, 540, 'Lower Town'],
};
for (const k in SPOTS) PLACE[k] = SPOTS[k][3];

for (const [id, n] of Object.entries(NPCS)) if (n.schedule && NPC[id]) NPC[id].sch = n.schedule;
export const ROAMERS = ['arthur', 'evelyn', 'felix', 'sora', 'aressaga'];
// The schedule entry in force now: [hour, place, activity?]. Hours may be fractions (7.5 = 07:30).
const entry = (id) => {
  const s = NPCS[id].schedule;
  return s.reduce((now, e) => (shared.S.min / 60 >= e[0] ? e : now), s.at(-1));
};
function spot(id, key) {
  if (SPOTS[key]) {
    const [area, x, y] = SPOTS[key];
    // Aressaga and Felix can share the east street, so keep them apart.
    return { area, x: id == 'aressaga' && key == 'townEast' ? x + 90 : x, y };
  }
  const [x, y] = spots(key, id).at(-1);
  return { area: 'hall', x, y };
}
shared.roamSpawn = (id) => {
  const [, key, activity] = entry(id),
    { area, x, y } = spot(id, key);
  return { area, x, y, home: { x, y }, at: key, activity, route: [], dir: [0, 0], t: 0 };
};

// When a new entry starts, walkers set off on foot through the doorways. Characters without
// walk art are moved only while the player cannot see it happen.
shared.roamStep = () => {
  const here = shared.S.area || 'hall',
    seen = (p) => p.area == here && Math.hypot(p.x - shared.S.x, p.y - shared.S.y) < 600;
  for (const id of ROAMERS) {
    const p = shared.people[id];
    if (!p) continue;
    const [, key, activity] = entry(id);
    if (key == p.at && activity == p.activity) continue;
    const to = spot(id, key),
      next = { home: { x: to.x, y: to.y }, at: key, activity, route: [] };
    if (NPCS[id].canWalk !== false)
      Object.assign(p, next, { legs: plan(p.area || 'hall', to.area), fails: 0, wait: 0 });
    else if (!seen(p) && !seen(to)) Object.assign(p, to, next);
  }
};
// Short location name for the goal line.
shared.whereIs = (id) => {
  const p = shared.people[id];
  if (!p) return '';
  return (
    { hall: 'Academy', town: 'Town', lower: 'Lower Town', library: 'Library', tunnel: 'Tunnel', forest: 'Ancient Forest' }[
      p.area || 'hall'
    ] || ''
  );
};
