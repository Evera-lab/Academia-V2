import { shared } from './shared.js';
import { update } from './update.js';
import { draw, characterName } from '../render/drawScene.js';
import { thing, read } from '../world/collisionAndObjects.js';
import { near, beginTalk } from '../npc/interaction.js';
import { GOAL, STEPS } from '../data/story.js';
import { cv } from './state.js';
import { folk } from '../world/townAndTravel.js';
import { route } from './pathfinding.js';

export function frame(now) {
  const dt = Math.min(0.05, (now - shared.last) / 1000);
  shared.last = now;
  if (shared.run) update(dt);
  draw();
  shared.padSync?.();
  const n = shared.run && near(),
    o = shared.run && !n && thing();
  shared.$('act').hidden = !n && !o;
  if (n || o) {
    const s =
      '[F] ' +
      (n ? 'Talk to ' + characterName(n) : (o.action ? o.verb || 'Study: ' : 'Read: ') + o.n);
    if (shared.$('act').textContent != s) shared.$('act').textContent = s;
  }
  const t =
    'Day ' +
    shared.S.day +
    '  ' +
    String((shared.S.min / 60) | 0).padStart(2, '0') +
    ':' +
    String((shared.S.min % 60) | 0).padStart(2, '0') +
    '\n' +
    (shared.ch1Goal() || GOAL[shared.S.step]) +
    atPlace(STEPS[shared.S.step]) +
    shared.sqGoal() +
    atPlace(['sora', '', 'sora', 'arthur', 'felix', 'sora'][shared.S.sq.s]);
  if (shared.$('info').textContent != t) shared.$('info').textContent = t;
  requestAnimationFrame(frame);
}
// “ (Library)” after a goal, so the player knows where to look.
const atPlace = (id) => {
  const w = id && shared.whereIs(id);
  return w ? ' (' + w + ')' : '';
};
const act = () => {
  if (!shared.run) return;
  const n = near(),
    o = thing();
  if (n) {
    beginTalk(n);
    shared.interact(n);
  }
  else if (o) o.action ? shared[o.action]() : shared.ch1Read(o) || read(o);
};
onkeydown = (e) => {
  if (!shared.$('learn').hidden || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
  const k = e.key.toLowerCase();
  if (k.startsWith('arrow')) e.preventDefault();
  shared.keys[k] = true;
  if (e.repeat || !shared.started) return;
  if (k == 'f') act();
  if (k == 'j') shared.run ? shared.journal() : shared.resume();
  if (k == 'c') shared.run ? shared.roster() : shared.resume();
  if (k == 'k') shared.run ? shared.japaneseHub() : shared.resume();
  if (k == 'b') shared.run ? shared.bag() : shared.resume();
  if (k == 'l') shared.run ? shared.studyHall() : shared.resume();
  if (k == 'escape') shared.run ? shared.pause() : shared.resume();
};
onkeyup = (e) => (shared.keys[e.key.toLowerCase()] = false);
onblur = () => (shared.keys = {});
cv.addEventListener('pointerdown', (e) => {
  if (!shared.run) return;
  const rc = cv.getBoundingClientRect(),
    wx = shared.cam.cx + (e.clientX - rc.left) / shared.cam.z,
    wy = shared.cam.cy + (e.clientY - rc.top) / shared.cam.z;
  const id = Object.keys(folk()).find((i) => {
      const p = shared.people[i];
      return Math.abs(p.x - wx) < 32 && wy > p.y - 125 && wy < p.y + 14;
    }),
    o = id
      ? null
      : shared
          .LT()
          .filter((t) => Math.hypot(t.x - wx, t.y - 35 - wy) < 52)
          .sort(
            (a, b) => Math.hypot(a.x - wx, a.y - 35 - wy) - Math.hypot(b.x - wx, b.y - 35 - wy),
          )[0];
  if (id) {
    shared.goal = { npc: id };
    shared.path = route(shared.people[id].x, shared.people[id].y);
    shared.mark = null;
  } else if (o) {
    shared.goal = { obj: o };
    shared.path = route(o.x, o.y);
    shared.mark = null;
  } else {
    shared.goal = null;
    shared.path = route(wx, wy);
    shared.mark = shared.path.length ? shared.path[shared.path.length - 1].slice() : null;
  }
});
shared.$('act').onclick = act;
shared.$('mb').onclick = () => shared.run && shared.pause();
