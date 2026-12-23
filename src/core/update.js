import { shared } from './shared.js';
import { route } from './pathfinding.js';
import { read } from '../world/collisionAndObjects.js';
import { NPC } from '../data/characters.js';
import { place, spots } from './state.js';
import { PATH, HUB } from '../world/mapLayout.js';

export function update(dt) {
  // Freeze movement and the in-game clock while the in-world Yuwanda bubble is open.
  if (shared.yuwandaBubbleOpen) return;
  shared.soraIdle(dt);
  shared.S.min += dt * 2;
  if (shared.S.min >= 1440) {
    shared.S.min -= 1440;
    shared.S.day++;
  }
  if (shared.updateYuwandaEvent) shared.updateYuwandaEvent(dt);
  if (shared.path.length) {
    const w = shared.path[0],
      ex = w[0] - shared.S.x,
      ey = w[1] - shared.S.y,
      d = Math.hypot(ex, ey),
      s = 170 * dt;
    if (d <= s) {
      shared.S.x = w[0];
      shared.S.y = w[1];
      shared.path.shift();
    } else {
      shared.S.x += (ex / d) * s;
      shared.S.y += (ey / d) * s;
      shared.me.dir = Math.abs(ex) > Math.abs(ey) ? [Math.sign(ex), 0] : [0, Math.sign(ey)];
    }
    shared.me.t += dt * 8;
  } else {
    shared.me.dir = [0, 0];
    shared.me.t = 0;
    shared.mark = null;
  }
  if (shared.goal) {
    const n = shared.goal.npc;
    let ok = n
      ? Math.hypot(shared.people[n].x - shared.S.x, shared.people[n].y - shared.S.y) < 62
      : !shared.path.length;
    if (!ok && !shared.path.length) {
      shared.path = route(shared.people[n].x, shared.people[n].y);
      ok = !shared.path.length;
    }
    if (ok) {
      const o = shared.goal.obj;
      shared.goal = null;
      shared.path = [];
      shared.me.dir = [0, 0];
      if (n) shared.interact(n);
      else if (o) o.action ? shared[o.action]() : read(o);
    }
  }
  shared.vermonteStep(dt);
  for (const id in shared.people) {
    if (!NPC[id] || id == 'vermonte') continue;
    const p = shared.people[id],
      to = place(id);
    if (to != p.at && !p.route.length) {
      p.route = [...(p.at == 'hall' ? [] : [...PATH[p.at]].reverse()), HUB, ...spots(to, id)];
      p.at = to;
    }
    p.dir = [0, 0];
    const w = p.route[0];
    if (w && Math.hypot(p.x - shared.S.x, p.y - shared.S.y) > 60) {
      const ex = w[0] - p.x,
        ey = w[1] - p.y,
        d = Math.hypot(ex, ey),
        s = 80 * dt;
      if (d <= s) {
        p.x = w[0];
        p.y = w[1];
        p.route.shift();
      } else {
        p.x += (ex / d) * s;
        p.y += (ey / d) * s;
        p.dir = Math.abs(ex) > Math.abs(ey) ? [Math.sign(ex), 0] : [0, Math.sign(ey)];
      }
    }
    p.t = p.dir[0] || p.dir[1] ? p.t + dt * 8 : 0;
  }
}
