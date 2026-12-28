import { vermonteFace } from '../characters/vermonteFaces.js';
import { shared } from '../core/shared.js';

shared.show = show;
shared.resume = resume;

function show(title, text, btns, face) {
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  const b = shared.$('box');
  b.innerHTML = '';
  b.className = '';
  if (face?.who == 'vermonte') face = vermonteFace(title, text);
  if (face) {
    const i = new Image();
    i.src = face.toDataURL();
    if (face.cls) i.className = (face.ex ? 'ex ' : '') + face.cls;
    b.append(i);
  }
  for (const [t, v] of [
    ['h2', title],
    ['p', text],
  ]) {
    const e = document.createElement(t);
    e.textContent = v;
    b.append(e);
  }
  for (const [t, f] of btns) {
    const e = document.createElement('button');
    e.textContent = t;
    e.onclick = f;
    b.append(e);
  }
  shared.$('modal').hidden = false;
}
function resume() {
  shared.$('modal').hidden = true;
  shared.run = shared.started = true;
  shared.$('hud').hidden = false;
}
