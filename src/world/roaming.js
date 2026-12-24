import { shared } from '../core/shared.js';
import { NPC } from '../data/characters.js';
import { PLACE } from './mapLayout.js';
import { place, spots } from '../core/state.js';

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

NPC.arthur.sch = [[6, 'library'], [12, 'hall'], [17, 'libraryDesk']];
NPC.evelyn.sch = [[6, 'hall'], [12, 'libraryDesk'], [17, 'townSquare']];
NPC.felix.sch = [[6, 'forestPlants'], [12, 'hall'], [17, 'townEast']];
NPC.sora.sch = [[6, 'tunnelRocks'], [12, 'forestRocks'], [17, 'terrace']];
// Aressaga, the architect, walks the streets studying the buildings.
const aressaga = () => (shared.S.min >= 14 * 60 || shared.S.min < 360 ? 'lowerStreet' : 'townEast');

export const ROAMERS = ['arthur', 'evelyn', 'felix', 'sora', 'aressaga'];
const due = (id) => (id == 'aressaga' ? aressaga() : place(id));
function spot(id, key) {
  if (SPOTS[key]) {
    const [area, x, y] = SPOTS[key];
    // Aressaga and Felix can share the east street, so keep them apart.
    return { area, x: id == 'aressaga' && key == 'townEast' ? x + 90 : x, y };
  }
  const [x, y] = spots(key, id).at(-1);
  return { area: 'hall', x, y };
}
shared.roamSpawn = (id) => ({ ...spot(id, due(id)), at: due(id), route: [], dir: [0, 0], t: 0 });

// Move to the next place only while the player cannot see it happen.
shared.roamStep = () => {
  const here = shared.S.area || 'hall',
    seen = (p) => p.area == here && Math.hypot(p.x - shared.S.x, p.y - shared.S.y) < 600;
  for (const id of ROAMERS) {
    const p = shared.people[id];
    if (!p) continue;
    const key = due(id);
    if (key == p.at) continue;
    const to = spot(id, key);
    if (!seen(p) && !seen(to)) Object.assign(p, to, { at: key });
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
