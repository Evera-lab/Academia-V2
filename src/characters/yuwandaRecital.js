import { shared } from '../core/shared.js';
import { pics } from '../core/state.js';
import { mood } from './affectionAndTalk.js';

shared.violinTalk = violinTalk;
shared.songHolds = songHolds;

// Special conversation while Yuwanda plays under the Ancient Tree, with the player's own music.
const OPENING =
  '“Oh, hello. I come here when the academy feels a little too busy. The tree has stood here for so long… somehow, it makes every unfinished thought feel quieter.”';
// text: player's line, face: expression, d: affection (first answer of the day only), reply
const CHOICES = [
  {
    text: 'That was beautiful. I could listen all afternoon.',
    face: 'happy',
    d: 4,
    reply: '“All afternoon? Careful. I may believe you, and play until the light is gone.”',
  },
  {
    text: 'I didn’t know you played the violin.',
    face: 'shy',
    d: 3,
    reply: '“Few people do. Rooms I can show anyone. This is… a little harder to share.”',
  },
  {
    text: 'May I stay here and listen for a while?',
    face: 'loving',
    d: 5,
    reply: '“Stay. Sit where the roots make a small chair. It is the best seat in the forest.”',
  },
  {
    text: 'What inspired you to play beneath this tree?',
    face: null,
    d: 3,
    reply:
      '“The sound. Leaves and old bark soften every note. Think of it as the finest room I never had to design.”',
  },
];

// One audio element for the whole game. The chosen file is only read locally, never uploaded.
const song = new Audio();
let songName = '';
let musicRow = null; // redraws the music section of the open panel

const atTree = () => !!(shared.people.yuwanda && shared.people.yuwanda.play);
// She does not leave while a chosen song is still playing for the player.
function songHolds() {
  return !song.paused && !song.ended;
}
// The music is heard only in the forest while she is performing.
let wanted = false; // false after the player presses Pause
setInterval(() => {
  const here = atTree() && shared.S.area == 'forest' && shared.$('title').hidden;
  if (atTree()) song.loop = shared.people.yuwanda.at == 'tree' && shared.yuwandaDue() == 'tree';
  if (!here && !song.paused) song.pause();
  else if (here && wanted && song.paused && !song.ended) song.play().catch(() => {});
}, 250);
song.onended = () => (wanted = false);
for (const type of ['play', 'pause', 'ended'])
  song.addEventListener(type, () => musicRow && musicRow());

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
function button(cls, text, onclick) {
  const b = el('button', cls, text);
  b.onclick = onclick;
  return b;
}

function music() {
  const sec = el('div', 'music'),
    name = el('span', 'song'),
    pick = el('input'),
    toggle = button('', '', () => {
      wanted = song.paused;
      if (wanted) song.play().catch(() => {});
      else song.pause();
    }),
    row = el('div', 'row');
  pick.type = 'file';
  pick.accept = 'audio/*';
  pick.hidden = true;
  pick.onchange = () => {
    const file = pick.files[0];
    if (!file) return;
    if (song.src) URL.revokeObjectURL(song.src);
    song.src = URL.createObjectURL(file);
    songName = file.name;
    wanted = true;
    song.play().catch(() => {});
    musicRow();
  };
  song.onerror = () => {
    songName = 'That file cannot be played';
    wanted = false;
    if (musicRow) musicRow();
  };
  row.append(
    name,
    toggle,
    button('', 'Choose song', () => pick.click()),
  );
  sec.append(
    el('h3', '', '♫ Your music for this performance'),
    row,
    el('small', '', 'Choose an audio file from your device. It stays on your device.'),
    pick,
  );
  musicRow = () => {
    name.textContent = songName || 'No song selected';
    toggle.hidden = !song.src || !!song.error;
    toggle.textContent = song.paused ? 'Play' : 'Pause';
  };
  musicRow();
  return sec;
}

function panel(face, text, choices) {
  shared.show('', '', []); // pauses the game and opens the modal
  shared.$('modal').classList.remove('talk');
  const box = shared.$('box');
  box.className = 'recital';
  box.innerHTML = '';
  shared.yface(face);
  const head = el('div', 'head'),
    avatar = new Image(),
    who = el('div');
  avatar.src = shared.pf('yuwanda').toDataURL();
  avatar.alt = 'Yuwanda';
  who.append(el('h2', '', 'Yuwanda'), el('div', 'sub', 'Under the Ancient Tree'));
  const close = button('close', '✕', shared.resume);
  close.ariaLabel = 'Close';
  head.append(avatar, who, close);
  box.append(head, el('p', '', text), ...choices.map(([t, f]) => button('choice', t, f)), music());
}

function violinTalk() {
  panel(
    null,
    OPENING,
    CHOICES.map((c) => [c.text, () => answer(c)]),
  );
}
function answer(c) {
  let note = '';
  if (shared.S.recital != shared.S.day) {
    shared.S.recital = shared.S.day;
    note = mood('yuwanda', c.d);
  }
  panel(c.face, c.reply + (note ? '\n\n' + note : ''), [
    ['Say something else', violinTalk],
    ['Listen quietly', shared.resume],
  ]);
}
