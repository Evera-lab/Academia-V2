import { shared } from './shared.js';
import { stepBehavior } from '../npc/behavior.js';
import { stepNpcs } from '../npc/movement.js';
import { beginTalk, stepInteraction } from '../npc/interaction.js';
import { route } from './pathfinding.js';
import { read } from '../world/collisionAndObjects.js';
import { walkable } from '../world/collisionAndObjects.js';

function manual() {
  const k = shared.keys,
    [x, y] = shared.stick || [0, 0];
  return [
    x || (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0),
    y || (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0),
  ];
}

export function update(dt) {
  shared.soraIdle(dt);
  if (!shared.freeze) shared.S.min += dt * 2;
  if (shared.S.min >= 1440) {
    shared.S.min -= 1440;
    shared.S.day++;
  }
  const [mx, my] = manual();
  if (mx || my) {
    // Joystick, arrows or keyboard take over from tap-to-walk.
    shared.path = [];
    shared.goal = null;
    shared.mark = null;
    const len = Math.max(1, Math.hypot(mx, my)),
      sx = (mx / len) * 170 * dt,
      sy = (my / len) * 170 * dt;
    // Try each axis on its own so the hero slides along walls.
    if (walkable(shared.S.x + sx, shared.S.y)) shared.S.x += sx;
    if (walkable(shared.S.x, shared.S.y + sy)) shared.S.y += sy;
    shared.me.dir = Math.abs(mx) > Math.abs(my) ? [Math.sign(mx), 0] : [0, Math.sign(my)];
    shared.me.t += dt * 8;
  } else if (shared.path.length) {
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
      if (n) {
        beginTalk(n);
        shared.interact(n);
      }
      else if (o) o.action ? shared[o.action]() : shared.ch1Read(o) || read(o);
    }
  }
  stepInteraction(dt);
  stepNpcs(dt);
  shared.yuwandaStep(dt);
  shared.roamStep();
  stepBehavior();
}
