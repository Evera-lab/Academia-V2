import { shared } from '../core/shared.js';
import { load, begin } from '../core/saveAndStart.js';
import { TEXT } from '../data/uiText.js';

shared.menu = menu;

// Title screen with the logo, shown before the game starts.
function menu() {
  shared.$('modal').classList.remove('talk');
  shared.run = false;
  shared.started = false;
  shared.keys = {};
  shared.$('hud').hidden = true;
  shared.$('modal').hidden = true;
  shared.$('title').hidden = false;
  const d = load();
  shared.$('t-cont').disabled = !d;
  shared.$('t-cont').dataset.sub = d ? 'Day ' + d.day : 'No saved game';
}
shared.$('t-new').onclick = () => {
  shared.$('title').hidden = true;
  shared.choose();
};
shared.$('t-cont').onclick = () => {
  const d = load();
  if (d) {
    shared.$('title').hidden = true;
    begin(d);
  }
};
shared.$('t-how').onclick = () =>
  shared.show(
    'How to Play',
    TEXT.controls +
      '\nF: talk or read · J: journal · M: map · C: people · B: bag · L: study hall · K: Japanese · Esc: pause',
    [['Back', () => (shared.$('modal').hidden = true)]],
  );
