import { vermonteFace } from '../characters/vermonteFaces.js';
import { NPC } from '../data/characters.js';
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
  decorateTalk(b, title);
  shared.$('modal').hidden = false;
}

// Conversation layout: name tag, large character art and an affection gauge.
function decorateTalk(box, title) {
  const id = shared.talkId,
    n = NPC[id];
  if (!shared.$('modal').classList.contains('talk') || !box.querySelector(':scope > img')) return;
  box.className = 'vn';
  if (!n || !title.startsWith(n.name)) return;
  const tag = document.createElement('small');
  tag.textContent = title.slice(n.name.length).replace(/^, /, '');
  box.querySelector('h2').replaceChildren(n.name, tag);
  const a = shared.S.friend[id] || 0,
    row = document.createElement('div');
  row.className = 'affection';
  row.innerHTML = `<span>Affection</span><meter min="-100" max="100" value="${a}" aria-label="Affection"></meter><b>${a > 0 ? '+' : ''}${a}</b>`;
  box.append(row);
}
function resume() {
  shared.$('modal').hidden = true;
  shared.run = shared.started = true;
  shared.$('hud').hidden = false;
}
