// Who can be talked to, turning to face the player, and the pause after a conversation.
import { shared } from '../core/shared.js';
import { NPCS } from '../data/npcs.js';
import { toward } from './behavior.js';
import { folk } from '../world/townAndTravel.js';

const COOLDOWN = 1.2; // seconds
let talking = null;

const distance = (p) => Math.hypot(p.x - shared.S.x, p.y - shared.S.y);

// The closest character in range, ignoring anyone you have only just finished talking to.
export const near = () =>
  Object.entries(folk())
    .filter(([id, p]) => !(p.cool > 0) && distance(p) < (NPCS[id]?.radius || 70))
    .sort((a, b) => distance(a[1]) - distance(b[1]))[0]?.[0];

export function beginTalk(id) {
  const p = shared.people[id];
  if (!p) return;
  talking = id;
  p.dir = [0, 0];
  p.t = 0;
  if (p.play) return; // keep the violin pose
  p.state = 'talking';
  p.face = toward(p);
}

// Called from update(), which only runs while no dialogue is open.
export function stepInteraction(dt) {
  for (const p of Object.values(shared.people))
    if (p.cool > 0 && (p.cool -= dt) <= 0) delete p.face;
  const p = shared.people[talking];
  if (p) p.cool = COOLDOWN;
  talking = null;
}
