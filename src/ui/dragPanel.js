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
