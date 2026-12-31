import { shared } from '../core/shared.js';
import { icon } from './gameIcons.js';

// The open-book window used by the journal and the world map: top tabs, a page area and a close button.
const TABS = [
  ['profile', 'Profile', () => shared.journal(), 'journal'],
  ['quests', 'Quests', () => shared.journal('quests'), 'quest'],
  ['records', 'Records', () => shared.journal('records'), 'learn'],
  ['people', 'People', () => shared.roster(), 'people'],
  ['map', 'Map', () => shared.worldMap(), 'map'],
  ['bag', 'Bag', () => ((shared.WHO = null), shared.bag()), 'bag'],
  ['settings', 'Settings', () => shared.settings(), 'settings'],
];
export function book(tab, kind) {
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.closeMenu?.();
  shared.$('modal').classList.remove('talk');
  const box = shared.$('box');
  box.innerHTML = '';
  box.className = 'book ' + kind;
  const nav = shared.el('nav', 'btabs');
  nav.setAttribute('aria-label', 'Journal sections');
  for (const [id, name, go, art] of TABS) {
    const b = shared.el('button', id == tab ? 'on' : '', name);
    if (id == tab) b.setAttribute('aria-current', 'page');
    b.insertAdjacentHTML('afterbegin', icon(art));
    b.onclick = go;
    nav.append(b);
  }
  const close = shared.el('button', 'bclose', '✕');
  close.setAttribute('aria-label', 'Close');
  close.onclick = shared.resume;
  const page = shared.el('div', 'bpage');
  box.append(nav, close, page);
  shared.$('modal').hidden = false;
  return page;
}
export const iconEl = (name) => {
  const s = shared.el('span', 'ico');
  s.innerHTML = icon(name);
  return s;
};
