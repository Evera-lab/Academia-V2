import { shared } from '../core/shared.js';
import { PLAYABLE_HEROES } from '../data/characters.js';
import { TEXT } from '../data/uiText.js';
import { begin, save } from '../core/saveAndStart.js';
import { fresh, pics } from '../core/state.js';

shared.choose = choose;
shared.pause = pause;

function choose() {
  shared.show('Choose a character to play', '', [
    ...PLAYABLE_HEROES.map((id) => [TEXT.heroNames[id], () => begin({ ...fresh(), hero: id })]),
    ['Back', shared.menu],
  ]);
  const box = shared.$('box');
  box.className = 'hero-pick';
  [...box.querySelectorAll('button')].slice(0, PLAYABLE_HEROES.length).forEach((b, i) => {
    const id = PLAYABLE_HEROES[i],
      label = TEXT.heroNames[id],
      im = new Image();
    im.src = pics[id].portrait.toDataURL();
    im.alt = '';
    if (id == 'yuwanda') im.className = 'yuwanda-portrait';
    im.setAttribute('aria-hidden', 'true');
    b.textContent = '';
    b.append(im, shared.el('span', '', label));
  });
}
function pause() {
  shared.show('Paused', '', [
    ['Resume', shared.resume],
    ['Save', save],
    ['Main Menu', shared.menu],
  ]);
}
