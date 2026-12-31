import { shared } from '../core/shared.js';

// Tap the day and quest panel to shrink it to the day and time only.
const KEY = 'academia-quest-min',
  box = shared.$('info');
let min = false;
try {
  min = localStorage.getItem(KEY) == '1';
} catch (e) {}
const show = () => {
  box.classList.toggle('min', min);
  box.setAttribute('aria-expanded', !min);
  box.title = min ? 'Show quests' : 'Minimize';
};
const flip = () => {
  min = !min;
  try {
    localStorage.setItem(KEY, min ? '1' : '0');
  } catch (e) {}
  show();
};
box.setAttribute('role', 'button');
box.tabIndex = 0;
box.onclick = () => {
  flip();
  box.blur();
};
box.onkeydown = (e) => {
  if (e.key != 'Enter' && e.key != ' ') return;
  e.preventDefault();
  e.stopPropagation();
  flip();
};
show();
