import { shared } from '../core/shared.js';
import { save } from '../core/saveAndStart.js';
import { icon } from './gameIcons.js';

shared.settings = settings;

// Device preferences live apart from the save file, so New Game never resets them.
const KEY = 'academia-ui';
const prefs = { minimap: true, quest: true, calm: false };
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(KEY)) || {});
} catch (e) {}
function apply() {
  const g = shared.$('game');
  g.classList.toggle('no-minimap', !prefs.minimap);
  g.classList.toggle('no-quest', !prefs.quest);
  g.classList.toggle('calm', prefs.calm);
}
function set(k, v) {
  prefs[k] = v;
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch (e) {}
  apply();
}
apply();

const el = (...a) => shared.el(...a);
const row = (label, control, note) => {
  const r = el('div', 'srow'),
    t = el('div');
  t.append(el('span', '', label));
  if (note) t.append(el('small', '', note));
  r.append(t, control);
  return r;
};
const toggle = (label, get, put, note) => {
  const b = el('button', 'switch');
  b.setAttribute('role', 'switch');
  b.setAttribute('aria-label', label);
  const show = () => b.setAttribute('aria-checked', !!get());
  b.onclick = () => {
    put(!get());
    show();
  };
  show();
  return row(label, b, note);
};
const slider = (label, min, max, step, value, put, note) => {
  const w = el('div', 'slide'),
    i = document.createElement('input'),
    o = el('output');
  Object.assign(i, { type: 'range', min, max, step, value });
  i.setAttribute('aria-label', label);
  const show = () => (o.textContent = Math.round(i.value * 100) + '%');
  i.oninput = () => {
    put(+i.value);
    show();
  };
  show();
  w.append(i, o);
  return row(label, w, note);
};

const SECTIONS = {
  Sound: () => [
    slider('Music volume', 0, 1, 0.05, shared.volume(), shared.volume, 'Music plays during seasonal events. Upload your own song from the ♪ button.'),
  ],
  Screen: () => [
    slider('Camera zoom', 0.3, 2.5, 0.05, shared.zoom, shared.setZoom),
    toggle('Fullscreen', () => document.fullscreenElement, () => shared.fullscreen()),
    toggle('Mini map', () => prefs.minimap, (v) => set('minimap', v)),
    toggle('Quest tracker', () => prefs.quest, (v) => set('quest', v)),
    toggle('Reduce motion', () => prefs.calm, (v) => set('calm', v), 'Stops menu animations.'),
  ],
  Controls: () => {
    const seg = el('div', 'seg');
    const mark = () => [...seg.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.id == shared.controlsMode()));
    for (const [id, name] of Object.entries(shared.controlModes)) {
      const b = el('button', '', name);
      b.dataset.id = id;
      b.onclick = () => {
        shared.setControls(id);
        mark();
      };
      seg.append(b);
    }
    mark();
    return [
      row('Movement', seg, 'Tap to walk always works.'),
      toggle('Free joystick', () => shared.stickFree(), (v) => shared.setStickFree(v), 'With Joystick selected: drag anywhere on the map and it appears under your finger.'),
      el('p', 'keys', 'Keys: F talk or read · J journal · M map · B bag · C people · L study hall · K Japanese · Esc pause'),
    ];
  },
  Game: () => {
    if (!shared.started) return [el('p', 'keys', 'Start or continue a game to save and change study options.')];
    const act = (label, fn) => {
      const b = el('button', 'wide', label);
      b.onclick = fn;
      return b;
    };
    return [
      toggle('Show romaji', () => shared.S.jp.romaji, (v) => (shared.S.jp.romaji = v), 'Latin letters under Japanese text.'),
      act('Save game', save),
      act('Return to title screen', () => {
        save();
        shared.menu();
      }),
    ];
  },
};
const ICON = { Sound: 'memories', Screen: 'full', Controls: 'settings', Game: 'journal' };

function close() {
  if (shared.started) shared.resume();
  else shared.$('modal').hidden = true;
}
function settings(tab = 'Screen') {
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.closeMenu?.();
  shared.$('modal').classList.remove('talk');
  const box = shared.$('box');
  box.innerHTML = '';
  box.className = 'settings';
  const nav = el('nav', 'stabs'),
    body = el('div', 'sbody');
  for (const name of Object.keys(SECTIONS)) {
    const b = el('button', name == tab ? 'on' : '');
    b.innerHTML = icon(ICON[name]);
    b.append(el('span', '', name));
    b.onclick = () => settings(name);
    nav.append(b);
  }
  body.append(...SECTIONS[tab]());
  const done = el('button', 'done', 'Done');
  done.onclick = close;
  box.append(el('h2', '', 'Settings'), nav, body, done);
  shared.$('modal').hidden = false;
  nav.querySelector('.on').focus({ preventScroll: true });
}

shared.$('stb').onclick = () => shared.run && settings();
addEventListener('keydown', (e) => {
  if (e.key == 'Escape' && !shared.started && !shared.$('modal').hidden && shared.$('box').className == 'settings') close();
});
