import { shared } from '../core/shared.js';
import { icon } from './gameIcons.js';

// The HUD menu: a crest button that opens a tray of game tiles.
const bar = shared.$('bar'),
  burger = shared.$('burger'),
  open = (v) => {
    bar.hidden = !v;
    burger.setAttribute('aria-expanded', v);
  };
const TILES = {
  jb: ['Journal', 'journal', 'J'],
  wmb: ['Map', 'map', 'M'],
  bb: ['Bag', 'bag', 'B'],
  cb: ['People', 'people', 'C'],
  lb: ['Learn', 'learn', 'L'],
  jpb: ['日本語', 'japanese', 'K'],
  stb: ['Settings', 'settings', ''],
  mb: ['Pause', 'pause', 'Esc'],
};
for (const [id, [name, art, key]] of Object.entries(TILES)) {
  const b = shared.$(id);
  b.innerHTML = icon(art) + '<span>' + name + '</span>' + (key ? '<kbd>' + key + '</kbd>' : '');
  bar.append(b);
}
burger.innerHTML = icon('crest') + '<i></i><i></i><i></i>';
burger.onclick = () => open(bar.hidden);
bar.addEventListener('click', () => open(false));
shared.closeMenu = () => open(false);
