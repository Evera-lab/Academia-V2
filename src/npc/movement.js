// NPC movement: stationary, patrol, wander and activity. Frame-rate independent.
import { shared } from '../core/shared.js';
import { NPCS } from '../data/npcs.js';
import { route } from '../core/pathfinding.js';
import { staticWalkable } from '../world/collisionAndObjects.js';

const STOP_NEAR_PLAYER = 80;
const BODY = 28;
const PATIENCE = 4; // seconds

// The next place to walk to, or null to stay put.
function goal(p, cfg, area) {
  if (p.legs?.length) return p.legs[0].at;
  if (cfg.behavior == 'patrol') return cfg.points[(p.i ??= 0) % cfg.points.length];
  if (!p.home) return null;
  if (cfg.behavior == 'wander') {
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * Math.PI * 2,
        r = cfg.range * (0.3 + 0.7 * Math.random()),
        x = p.home.x + Math.cos(a) * r,
        y = p.home.y + Math.sin(a) * r;
      if (staticWalkable(x, y, area)) return [x, y];
    }
    return null;
  }
  if (cfg.behavior == 'activity' && Math.hypot(p.home.x - p.x, p.home.y - p.y) > 6)
    return [p.home.x, p.home.y];
  return null;
}

// Step through the doorway at the end of the current leg.
function cross(p) {
  const { area, x, y } = p.legs.shift();
  Object.assign(p, { area, x, y, route: [], fails: 0, wait: 0 });
}

// True when a step would push into another character in the same area.
function blocked(id, area, p, x, y) {
  const others = Object.entries(shared.people)
    .filter(([o, q]) => !p.legs?.length && o != id && (q.area || 'hall') == area) // travellers pass each other
    .map(([, q]) => q);
  if ((shared.S.area || 'hall') == area && !(p.legs?.length && p.held > PATIENCE)) others.push(shared.S);
  return others.some((q) => {
    const d = Math.hypot(q.x - x, q.y - y);
    return d < BODY && d < Math.hypot(q.x - p.x, q.y - p.y);
  });
}

export function stepNpcs(dt) {
  let planned = false; // at most one path search per frame
  for (const [id, p] of Object.entries(shared.people)) {
    const cfg = NPCS[id];
    // Yuwanda has her own trip code; at === null means an event has seated this character.
    if (!cfg || cfg.canWalk === false || (cfg.behavior == 'stationary' && !p.legs?.length) || id == 'yuwanda' || p.at === null)
      continue;
    const area = p.area || 'hall';
    p.dir = [0, 0];
    if (p.cool > 0) {
      p.t = 0;
      continue;
    }
    const met =
      (shared.S.area || 'hall') == area &&
      Math.hypot(p.x - shared.S.x, p.y - shared.S.y) < STOP_NEAR_PLAYER;
    // Someone on a journey waits a few seconds for you, then carries on past.
    p.held = met ? (p.held || 0) + dt : 0;
    const passing = p.legs?.length && p.held > PATIENCE;
    if ((met && !passing) || p.wait > 0) {
      if (!met) p.wait -= dt;
      p.t = 0;
      continue;
    }
    if (!p.route?.length) {
      const to = !planned && goal(p, cfg, area);
      if (!to) {
        p.t = 0;
        continue;
      }
      planned = true;
      p.route = route(to[0], to[1], p, area);
      if (!p.route.length) {
        // Already at the door, or no way to it after three tries: go through.
        if (p.legs?.length && (Math.hypot(to[0] - p.x, to[1] - p.y) < 14 || (p.fails = (p.fails || 0) + 1) > 2)) {
          if (p.fails) console.warn(`${id}: no path to a door in ${area}`);
          cross(p);
        } else {
          if (cfg.behavior == 'activity' && !p.legs?.length) p.home = { x: p.x, y: p.y };
          p.i = (p.i || 0) + 1; // unreachable patrol point: try the next one
          p.wait = 2;
        }
        continue;
      }
    }
    let left = cfg.speed * dt;
    while (left > 0 && p.route.length) {
      const [wx, wy] = p.route[0],
        ex = wx - p.x,
        ey = wy - p.y,
        d = Math.hypot(ex, ey),
        s = Math.min(left, d),
        x = d ? p.x + (ex / d) * s : wx,
        y = d ? p.y + (ey / d) * s : wy;
      if (blocked(id, area, p, x, y)) {
        p.route = [];
        p.wait = 1;
        break;
      }
      p.x = x;
      p.y = y;
      left -= s;
      if (d) p.dir = Math.abs(ex) * 2 > Math.abs(ey) ? [Math.sign(ex), 0] : [0, Math.sign(ey)];
      if (s >= d) {
        p.route.shift();
        if (!p.route.length && p.legs?.length) {
          cross(p);
          break;
        }
        if (!p.route.length) {
          // The spot itself may be inside a wall or furniture: settle at the nearest reachable point.
          if (cfg.behavior == 'activity') p.home = { x: p.x, y: p.y };
          p.wait = cfg.pause || 0;
          p.i = (p.i || 0) + 1;
          p.stops = (p.stops || 0) + 1;
        }
      }
    }
    p.t = p.dir[0] || p.dir[1] ? p.t + dt * 8 : 0;
  }
}
