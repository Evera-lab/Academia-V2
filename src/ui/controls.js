import { shared } from '../core/shared.js';

// On-screen movement: tap to walk (always on), plus an optional joystick or arrow pad.
const KEY = 'academia-controls';
const NAMES = { tap: 'Tap to walk', joystick: 'Joystick', arrows: 'Arrows' };
let mode = matchMedia('(pointer: coarse)').matches ? 'joystick' : 'tap';
try {
  mode = NAMES[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : mode;
} catch (e) {}
shared.stick = [0, 0];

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
  if (mode == 'joystick') {
    const knob = document.createElement('i');
    pad.append(knob);
    hold(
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
    pad.onpointerdown = null;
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
build();

shared.padSync = () => {
  const show = mode != 'tap' && shared.run && shared.started;
  if (pad.hidden == show) {
    pad.hidden = !show;
    stop();
  }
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
