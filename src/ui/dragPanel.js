// Learn screens float on the right and can be dragged by their top 56px.
const PANELS = '#learn, #modal.learnfull #box, #ieltsWin';
const root = document.documentElement.style;
let dx = 0,
  dy = 0,
  drag = null;
const move = (x, y) => {
  dx = x;
  dy = y;
  root.setProperty('--dx', x + 'px');
  root.setProperty('--dy', y + 'px');
};
addEventListener(
  'pointerdown',
  (e) => {
    const p = e.target.closest?.(PANELS);
    if (!p || e.target.closest('button, input, textarea, select, a')) return;
    const r = p.getBoundingClientRect();
    if (e.clientY - r.top > 56) return;
    drag = { x: e.clientX, y: e.clientY, dx, dy, r };
    e.preventDefault();
  },
  true,
);
addEventListener('pointermove', (e) => {
  if (!drag) return;
  const { r } = drag;
  // Keep part of the header on screen so the window can always be dragged back.
  const x = Math.min(Math.max(e.clientX - drag.x, 80 - r.right), innerWidth - 80 - r.left);
  const y = Math.min(Math.max(e.clientY - drag.y, -r.top), innerHeight - 56 - r.top);
  move(drag.dx + x, drag.dy + y);
});
addEventListener('pointerup', () => (drag = null));
addEventListener('pointercancel', () => (drag = null));
addEventListener('resize', () => move(0, 0));

// Resize handle on the lower left corner (the window sits on the right).
// Drag it, or focus it and use the arrow keys. Double-click resets the size.
const sizer = document.createElement('button');
sizer.id = 'sizer';
sizer.textContent = '⤡';
sizer.title = 'Drag to resize. Double-click to reset.';
sizer.setAttribute('aria-label', 'Resize learning window');
sizer.hidden = true;
document.body.append(sizer);

const shown = () => [...document.querySelectorAll(PANELS)].find((p) => p.getClientRects().length);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
let size = null,
  from = null;

// r is the window as it is now; w and h are the wanted size. The right edge stays put.
function fit(r, w, h) {
  const right = clamp(r.right, 200, innerWidth),
    top = clamp(r.top, 0, innerHeight - 200);
  w = clamp(w, 280, right);
  h = clamp(h, 240, innerHeight - top);
  size = { w, h };
  for (const [k, v] of [['--pl', right - w - dx], ['--pt', top - dy], ['--pw', w], ['--ph', h]])
    root.setProperty(k, v + 'px');
  document.documentElement.classList.add('sized');
  try {
    localStorage.setItem('learnSize', JSON.stringify(size));
  } catch (e) {}
}
const reset = () => {
  size = null;
  move(0, 0);
  document.documentElement.classList.remove('sized');
  try {
    localStorage.removeItem('learnSize');
  } catch (e) {}
};

sizer.addEventListener('pointerdown', (e) => {
  const p = shown();
  if (!p) return;
  from = { x: e.clientX, y: e.clientY, r: p.getBoundingClientRect() };
  sizer.setPointerCapture(e.pointerId);
  e.preventDefault();
});
sizer.addEventListener('pointermove', (e) => {
  if (from) fit(from.r, from.r.width - (e.clientX - from.x), from.r.height + (e.clientY - from.y));
});
sizer.addEventListener('lostpointercapture', () => (from = null));
sizer.addEventListener('dblclick', reset);
sizer.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [24, 0], ArrowRight: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] }[e.key];
  const p = shown();
  if (!d || !p) return;
  e.preventDefault();
  e.stopPropagation();
  const r = p.getBoundingClientRect();
  fit(r, r.width + d[0], r.height + d[1]);
});

// Restore the saved size, docked at the top right.
const restore = () => {
  try {
    const s = JSON.parse(localStorage.getItem('learnSize'));
    if (s) fit({ right: innerWidth - 6, top: 6 }, s.w, s.h);
  } catch (e) {}
};
restore();
addEventListener('resize', restore);

// Keep the handle on whichever learn window is open.
(function follow() {
  const p = shown();
  sizer.hidden = !p;
  if (p) {
    const r = p.getBoundingClientRect();
    sizer.style.left = clamp(r.left - 8, 2, innerWidth - 36) + 'px';
    sizer.style.top = clamp(r.bottom - 26, 2, innerHeight - 36) + 'px';
  }
  requestAnimationFrame(follow);
})();
