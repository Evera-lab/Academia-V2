import { shared } from '../core/shared.js';

// Map zoom: the on-screen + / − / 1:1 buttons only.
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

const box = document.createElement('div');
box.id = 'zoom';
for (const [label, name, step] of [['+', 'Zoom in', 1.2], ['−', 'Zoom out', 1 / 1.2], ['1:1', 'Reset zoom', 0]]) {
  const b = document.createElement('button');
  b.textContent = label;
  b.title = name;
  b.setAttribute('aria-label', name);
  b.onclick = () => {
    set(step ? shared.zoom * step : 1);
    b.blur();
  };
  box.append(b);
}
shared.$('hud').append(box);

// Zoom changes only through the buttons above. Ctrl + scroll (and trackpad pinch) would
// otherwise zoom the whole page, so block that too.
addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey) e.preventDefault();
  },
  { passive: false },
);
