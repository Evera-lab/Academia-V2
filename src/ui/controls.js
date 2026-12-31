import { shared } from '../core/shared.js';

// On-screen movement: tap to walk (always on), plus an optional joystick or arrow pad.
const KEY = 'academia-controls';
const NAMES = { tap: 'Tap to walk', joystick: 'Joystick', arrows: 'Arrows' };
let mode = matchMedia('(pointer: coarse)').matches ? 'joystick' : 'tap';
try {
  mode = NAMES[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : mode;
} catch (e) {}
shared.stick = [0, 0];

// Joystick position: fixed in the corner, or free (appears wherever you drag).
const FREE = 'academia-stick-free';
let free = false;
try {
  free = localStorage.getItem(FREE) == '1';
} catch (e) {}
let drag = null;

const pad = document.createElement('div');
pad.id = 'pad';
pad.hidden = true;
shared.$('game').append(pad);
const stop = () => (shared.stick = [0, 0]);

// Follow one finger from press to release.
function hold(el, move, end) {
  el.onpointerdown = (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    move(e);
    el.onpointermove = move;
  };
  el.onpointerup = el.onpointercancel = el.onlostpointercapture = () => {
    el.onpointermove = null;
    end();
  };
}

function build() {
  pad.className = mode;
  pad.textContent = '';
  stop();
  release();
  pad.onpointerdown = pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = pad.onpointermove = null;
  if (mode == 'joystick') {
    pad.classList.toggle('free', free);
    const knob = document.createElement('i');
    pad.append(knob);
    if (!free) hold(
      pad,
      (e) => {
        const r = pad.getBoundingClientRect(),
          max = r.width / 2;
        let x = (e.clientX - r.left - max) / max,
          y = (e.clientY - r.top - max) / max;
        const d = Math.hypot(x, y);
        if (d > 1) {
          x /= d;
          y /= d;
        }
        knob.style.transform = `translate(${x * max * 0.6}px, ${y * max * 0.6}px)`;
        shared.stick = d < 0.2 ? [0, 0] : [x, y];
      },
      () => {
        knob.style.transform = '';
        stop();
      },
    );
  } else if (mode == 'arrows') {
    for (const [name, label, x, y] of [
      ['up', '▲', 0, -1],
      ['left', '◀', -1, 0],
      ['right', '▶', 1, 0],
      ['down', '▼', 0, 1],
    ]) {
      const b = document.createElement('button');
      b.className = name;
      b.textContent = label;
      b.setAttribute('aria-label', 'Move ' + name);
      hold(b, () => (shared.stick = [x, y]), stop);
      pad.append(b);
    }
  }
}
// Free joystick: a short tap still walks; dragging turns into a joystick under the finger.
function release() {
  drag = null;
  pad.style.cssText = '';
  if (pad.firstChild) pad.firstChild.style.transform = '';
  stop();
}
const canvas = shared.$('c');
canvas.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return release(); // second finger: leave pinch zoom alone
  if (mode == 'joystick' && free && shared.run && e.button == 0) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId != drag.id) return;
  if (!shared.run) return release();
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y,
    d = Math.hypot(dx, dy);
  if (!drag.on) {
    if (d < 12) return;
    drag.on = true;
    canvas.setPointerCapture(e.pointerId);
    shared.path = [];
    shared.goal = shared.mark = null;
    const r = shared.$('game').getBoundingClientRect();
    pad.style.cssText = `left:${drag.x - r.left - 66}px;top:${drag.y - r.top - 66}px;bottom:auto;opacity:1`;
  }
  const k = Math.min(1, d / 56) / (d || 1);
  pad.firstChild.style.transform = `translate(${dx * k * 40}px, ${dy * k * 40}px)`;
  shared.stick = d < 12 ? [0, 0] : [dx * k, dy * k];
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => drag?.id == e.pointerId && release());
build();

shared.padSync = () => {
  const show = mode != 'tap' && shared.run && shared.started;
  if (pad.hidden == show) {
    pad.hidden = !show;
    stop();
  }
};
shared.stickFree = () => free;
shared.setStickFree = (v) => {
  free = v;
  try {
    localStorage.setItem(FREE, v ? '1' : '0');
  } catch (e) {}
  build();
};
shared.controlsName = () => NAMES[mode];
shared.controlModes = NAMES;
shared.controlsMode = () => mode;
shared.setControls = (id) => {
  mode = id;
  try {
    localStorage.setItem(KEY, id);
  } catch (e) {}
  build();
};
shared.controlsMenu = () =>
  shared.show('Controls', 'Tap to walk always works. Choose an extra control:', [
    ...Object.entries(NAMES).map(([id, name]) => [
      (id == mode ? '✓ ' : '') + name,
      () => {
        shared.setControls(id);
        shared.controlsMenu();
      },
    ]),
    ['Back', shared.pause],
  ]);
