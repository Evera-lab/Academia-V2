import { shared } from '../core/shared.js';
import { iconData } from './gameIcons.js';

// Tap the day and quest panel to shrink it to a quest icon.
const KEY = 'academia-quest-min',
  box = shared.$('info');
let min = false;
try {
  min = localStorage.getItem(KEY) == '1';
} catch (e) {}
const show = () => {
  box.classList.toggle('min', min);
  box.setAttribute('aria-expanded', !min);
  box.setAttribute('aria-label', min ? 'Show day and quests' : 'Minimize day and quests');
  box.title = min ? 'Show quests' : 'Minimize';
};
const flip = () => {
  min = !min;
  try {
    localStorage.setItem(KEY, min ? '1' : '0');
  } catch (e) {}
  show();
};
box.style.setProperty('--quest-icon', 'url("' + iconData('quest') + '")');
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
