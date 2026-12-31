import { shared } from '../core/shared.js';
import { cv } from '../core/state.js';

// Map zoom: buttons, +/-/0 keys and two-finger pinch.
// drawScene applies it as one scale for both axes, so nothing gets stretched.
const KEY = 'academia-zoom',
  MAX = 2.5;
let saved = 1;
try {
  saved = +localStorage.getItem(KEY) || 1;
} catch (e) {}
const set = (z) => {
  shared.zoom = Math.max(0.3, Math.min(MAX, z));
  try {
    localStorage.setItem(KEY, shared.zoom);
  } catch (e) {}
};
set(saved);
shared.setZoom = set;

// Magnifier icons drawn in the gold-and-navy style of the icon sheet.
const lens = (mark) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-linecap="round">' +
  '<path d="M15 15l5.500 5.500" stroke="#10132b" stroke-width="6"/><path d="M15 15l5.500 5.500" stroke="#f2b63c" stroke-width="3"/>' +
  '<circle cx="10" cy="10" r="7" fill="#dbe8ff" stroke="#10132b" stroke-width="4.500"/><circle cx="10" cy="10" r="7" stroke="#f2b63c" stroke-width="2"/>' +
  '<path d="' + mark + '" stroke="#10132b" stroke-width="2"/></svg>';
const ICONS = {
  '+': lens('M7 10h6M10 7v6'),
  '−': lens('M7 10h6'),
  '1:1': lens('M8 8.500l1-.800v5M12.500 8.500l1-.800v5'),
};

const box = document.createElement('div');
box.id = 'zoom';
for (const [label, name, step] of [['+', 'Zoom in', 1.2], ['−', 'Zoom out', 1 / 1.2], ['1:1', 'Reset zoom', 0]]) {
  const b = document.createElement('button');
  b.innerHTML = ICONS[label];
  b.title = name;
  b.setAttribute('aria-label', name);
  b.onclick = () => {
    set(step ? shared.zoom * step : 1);
    b.blur();
  };
  box.append(b);
}
// Magnifier button folds the zoom buttons away.
const fold = document.createElement('button');
fold.id = 'zoomfold';
fold.innerHTML = lens('');
let small = false;
try {
  small = localStorage.getItem(KEY + '-small') == '1';
} catch (e) {}
const show = () => {
  box.classList.toggle('small', small);
  fold.title = small ? 'Show zoom buttons' : 'Hide zoom buttons';
  fold.setAttribute('aria-label', fold.title);
  fold.setAttribute('aria-expanded', !small);
};
fold.onclick = () => {
  small = !small;
  try {
    localStorage.setItem(KEY + '-small', small ? '1' : '0');
  } catch (e) {}
  show();
  fold.blur();
};
box.prepend(fold);
show();
// Inside the menu column, so it can never sit on top of the menu.
shared.$('side').append(box);

// The mouse wheel does not zoom. It is only blocked so ctrl+wheel cannot zoom the page.
cv.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
// Stops middle-click autoscroll.
cv.addEventListener('mousedown', (e) => e.button == 1 && e.preventDefault());
addEventListener('keydown', (e) => {
  if (!shared.run || e.ctrlKey || e.metaKey) return;
  if (e.key == '+' || e.key == '=') set(shared.zoom * 1.2);
  if (e.key == '-') set(shared.zoom / 1.2);
  if (e.key == '0') set(1);
});

const fingers = new Map();
let gap = 0;
const spread = () => {
  const [a, b] = [...fingers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType != 'touch') return;
  if (e.isPrimary) fingers.clear();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size == 2) {
    gap = spread();
    // A pinch is not a tap: cancel the walk the first finger started.
    shared.path = [];
    shared.goal = null;
    shared.mark = null;
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size != 2) return;
  const now = spread();
  if (gap) set((shared.zoom * now) / gap);
  gap = now;
});
for (const type of ['pointerup', 'pointercancel']) cv.addEventListener(type, (e) => fingers.delete(e.pointerId));
