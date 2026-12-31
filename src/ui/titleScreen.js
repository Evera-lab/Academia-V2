import { shared } from '../core/shared.js';
import { icon } from './gameIcons.js';

// Title screen: "Touch to Start" first, then the main buttons and a column of round shortcuts.
const title = shared.$('title'),
  nav = title.querySelector('nav'),
  press = shared.$('t-press');

shared.fullscreen = () => {
  const d = document;
  (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.())?.catch(() => {});
};

const decorate = (id, art, label) => (shared.$(id).innerHTML = icon(art) + '<span>' + label + '</span>');
decorate('t-set', 'settings', 'Settings');
decorate('t-how', 'guide', 'Guide');
decorate('t-full', 'full', 'Fullscreen');
shared.$('t-set').onclick = () => shared.settings();
shared.$('t-full').onclick = shared.fullscreen;
shared.$('t-full').hidden = !document.fullscreenEnabled;

const focusMain = () => shared.$(shared.$('t-cont').disabled ? 't-new' : 't-cont').focus();
let pressed = false;
function stage() {
  title.classList.toggle('waiting', !pressed);
  press.hidden = pressed;
  nav.hidden = !pressed;
  if (pressed) focusMain();
  else press.focus();
}
// Anywhere on the picture counts as "start", not only the words.
title.addEventListener('click', (e) => {
  if (pressed || e.target.closest('.side')) return;
  pressed = true;
  stage();
});
const toTitle = shared.menu;
shared.menu = () => {
  shared.closeMenu?.();
  toTitle();
  stage();
};

// Give the pause window the same game styling.
const pause = shared.pause;
shared.pause = () => {
  pause();
  shared.$('box').classList.add('pause-menu');
};
