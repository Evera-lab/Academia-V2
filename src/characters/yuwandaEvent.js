import { shared } from '../core/shared.js';
import { place, spots } from '../core/state.js';
import { THINGS } from '../data/readableObjects.js';
import { mood } from './affectionAndTalk.js';

// Yuwanda's afternoon violin vignette in The Ancient Forest.
const START_MINUTE = 11 * 60 + 30;
const LAST_START_MINUTE = 14 * 60 + 30;
const END_MINUTE = 17 * 60;
// The red-marked position in the user's screenshot: left/lower side of the tree trunk.
const TREE_SPOT = [885, 400];
const SPEED = 94;

const FOREST_ROUTE = [
  [805, 875],
  [725, 875],
  [715, 865],
  [695, 865],
  [685, 855],
  [665, 855],
  [655, 845],
  [635, 845],
  [625, 835],
  [615, 835],
  [595, 815],
  [575, 815],
  [555, 795],
  [555, 765],
  [565, 755],
  [565, 705],
  [575, 705],
  [605, 675],
  [625, 675],
  [645, 655],
  [645, 585],
  [605, 545],
  [605, 525],
  [585, 505],
  [585, 465],
  [595, 455],
  [595, 445],
  [635, 405],
  [635, 345],
  [655, 325],
  [675, 325],
  [685, 315],
  [685, 305],
  [695, 305],
  [705, 295],
  [765, 295],
  [815, 345],
  [815, 355],
  [835, 365],
  [855, 380],
  [872, 392],
  TREE_SPOT,
];

const createEvent = () => ({
  active: false,
  phase: 'idle',
  area: 'hall',
  x: 0,
  y: 0,
  dir: [0, 0],
  t: 0,
  route: [],
});
shared.yuwandaEvent = createEvent();
shared.yuwandaBubbleOpen = false;
shared.resetYuwandaEvent = () => {
  closeBubble();
  shared.yuwandaEvent = createEvent();
};

const hallRouteFrom = (x, y) =>
  x < 650
    ? [
        [600, 710],
        [700, 720],
        [840, 730],
        [840, 860],
      ]
    : [
        [Math.max(1050, x - 240), Math.min(455, y + 8)],
        [1020, 500],
        [940, 600],
        [840, 700],
        [840, 860],
      ];

function beginJourney() {
  const e = shared.yuwandaEvent;
  const person = shared.people.yuwanda;
  const start = person ? [person.x, person.y] : [450, 690];
  e.active = true;
  e.phase = 'walking';
  e.area = 'hall';
  e.x = start[0];
  e.y = start[1];
  e.dir = [0, 0];
  e.t = 0;
  e.route = hallRouteFrom(e.x, e.y);
}

function enterStage(area, x, y, route) {
  const e = shared.yuwandaEvent;
  e.area = area;
  e.x = x;
  e.y = y;
  e.dir = [0, 0];
  e.t = 0;
  e.route = route.map((point) => point.slice());
  e.phase = 'walking';
}

function arriveAtTree() {
  const e = shared.yuwandaEvent;
  e.area = 'forest';
  e.x = TREE_SPOT[0];
  e.y = TREE_SPOT[1];
  e.dir = [0, 0];
  e.t = 0;
  e.route = [];
  e.phase = 'playing';
}

function finishJourney() {
  closeBubble();
  const e = shared.yuwandaEvent;
  e.active = false;
  e.phase = 'done';
  shared.S.yuwandaViolinDay = shared.S.day;
  stopLocalAudio();
  const person = shared.people.yuwanda;
  if (person) {
    const nextPlace = place('yuwanda');
    const nextSpot = spots(nextPlace, 'yuwanda').at(-1);
    person.x = nextSpot[0];
    person.y = nextSpot[1];
    person.at = nextPlace;
    person.route = [];
    person.dir = [0, 0];
    person.t = 0;
  }
}

function nextStage() {
  const e = shared.yuwandaEvent;
  if (e.area == 'hall') {
    enterStage('town', 850, 415, [
      [760, 425],
      [650, 425],
      [540, 425],
      [520, 345],
      [520, 250],
      [520, 170],
      [521, 118],
    ]);
  } else if (e.area == 'town') {
    enterStage('tunnel', 420, 653, [
      [420, 560],
      [420, 450],
      [420, 350],
      [420, 250],
      [400, 160],
      [400, 115],
    ]);
  } else if (e.area == 'tunnel') {
    enterStage('forest', 821, 899, FOREST_ROUTE);
  } else {
    arriveAtTree();
  }
}

function updateWalking(e, dt) {
  let remaining = SPEED * dt;
  while (remaining > 0 && e.route.length) {
    const target = e.route[0];
    const dx = target[0] - e.x;
    const dy = target[1] - e.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= remaining || distance < 0.01) {
      e.x = target[0];
      e.y = target[1];
      e.route.shift();
      remaining -= distance;
      e.dir = [0, 0];
    } else {
      e.x += (dx / distance) * remaining;
      e.y += (dy / distance) * remaining;
      e.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      remaining = 0;
    }
  }
  if (e.dir[0] || e.dir[1]) e.t += dt * 8;
  else e.t = 0;
  if (!e.route.length) nextStage();
}

shared.updateYuwandaEvent = (dt) => {
  const e = shared.yuwandaEvent;
  const now = shared.S.min;
  if (!e.active) {
    if (
      now >= START_MINUTE &&
      now < LAST_START_MINUTE &&
      shared.S.yuwandaViolinDay != shared.S.day
    )
      beginJourney();
    return;
  }
  if (now >= END_MINUTE || e.phase == 'done') {
    finishJourney();
    return;
  }
  if (e.phase == 'walking') updateWalking(e, dt);
};

// Local audio is deliberately browser-local. The selected file is never uploaded.
let localAudioUrl = null;
const audioElement = shared.$('yuwanda-local-audio');
const audioInput = shared.$('yuwanda-audio-file');
const songName = shared.$('yuwanda-song-name');
const audioStatus = shared.$('yuwanda-audio-status');
const clearSongButton = shared.$('yuwanda-clear-song');

function stopLocalAudio() {
  if (audioElement) {
    audioElement.pause();
    audioElement.currentTime = 0;
  }
}

function chooseLocalSong() {
  if (audioInput) audioInput.click();
}

if (audioInput) {
  audioInput.addEventListener('change', () => {
    const file = audioInput.files && audioInput.files[0];
    if (!file) return;
    if (file.type && !file.type.startsWith('audio/')) {
      if (audioStatus) audioStatus.textContent = 'Please choose an audio file.';
      audioInput.value = '';
      return;
    }
    if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    localAudioUrl = URL.createObjectURL(file);
    audioElement.src = localAudioUrl;
    audioElement.hidden = false;
    if (songName) songName.textContent = file.name;
    if (audioStatus) audioStatus.textContent = 'Playing from your device only.';
    if (clearSongButton) clearSongButton.hidden = false;
    // File selection is a user gesture. If autoplay is blocked, native controls stay available.
    audioElement.play().catch(() => {
      if (audioStatus) audioStatus.textContent = 'Press play on the audio player to start your song.';
    });
  });
}

if (clearSongButton) {
  clearSongButton.addEventListener('click', () => {
    stopLocalAudio();
    if (audioElement) {
      audioElement.removeAttribute('src');
      audioElement.load();
      audioElement.hidden = true;
    }
    if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    localAudioUrl = null;
    if (songName) songName.textContent = 'No song selected';
    if (audioStatus) audioStatus.textContent = 'Choose an audio file from your device.';
    clearSongButton.hidden = true;
    if (audioInput) audioInput.value = '';
  });
}

function setExpression(expression) {
  if (!shared.yuwandaMood) return;
  const face = shared.yuwandaMood(expression);
  const img = shared.$('yuwanda-bubble-face');
  if (img && face && face.toDataURL) img.src = face.toDataURL();
}

function updateBubblePosition() {
  const bubble = shared.$('yuwanda-bubble');
  const game = shared.$('game');
  const e = shared.yuwandaEvent;
  if (!bubble || bubble.hidden || !game || !e || e.area != 'forest') return;
  const anchorX = (e.x - shared.cam.cx) * shared.cam.z;
  const anchorY = (e.y - shared.cam.cy) * shared.cam.z;
  const width = bubble.offsetWidth || 360;
  const height = bubble.offsetHeight || 280;
  let left = anchorX + 48;
  let tailOnLeft = true;
  if (left + width > game.clientWidth - 12) {
    left = anchorX - width - 48;
    tailOnLeft = false;
  }
  left = Math.max(10, Math.min(game.clientWidth - width - 10, left));
  const top = Math.max(10, Math.min(game.clientHeight - height - 10, anchorY - height * 0.55));
  bubble.classList.toggle('yb-tail-left', tailOnLeft);
  bubble.classList.toggle('yb-tail-right', !tailOnLeft);
  bubble.style.left = `${left}px`;
  bubble.style.top = `${top}px`;
}
shared.positionYuwandaBubble = updateBubblePosition;

function closeBubble() {
  shared.yuwandaBubbleOpen = false;
  const bubble = shared.$('yuwanda-bubble');
  if (bubble) bubble.hidden = true;
  if (shared.yuwandaEvent) shared.yuwandaEvent.talking = false;
  shared.keys = {};
}
shared.closeYuwandaBubble = closeBubble;

function showBubble(message, options = [], expression = 'happy') {
  const bubble = shared.$('yuwanda-bubble');
  const text = shared.$('yuwanda-bubble-text');
  const buttons = shared.$('yuwanda-bubble-options');
  if (!bubble || !text || !buttons) return;
  shared.yuwandaBubbleOpen = true;
  shared.keys = {};
  shared.path = [];
  shared.goal = null;
  shared.mark = null;
  shared.yuwandaEvent.talking = true;
  setExpression(expression);
  text.textContent = message;
  buttons.replaceChildren();
  for (const [label, callback] of options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', callback);
    buttons.append(button);
  }
  bubble.hidden = false;
  updateBubblePosition();
}

const followUpOptions = () => [
  [
    'What does this old tree mean to you?',
    () =>
      showBubble(
        '“It reminds me that beautiful things do not need to hurry. The tree keeps growing, season after season. I think I want my music to feel a little like that.”',
        followUpOptions(),
        'calm',
      ),
  ],
  [
    'Tell me how you learned the violin.',
    () =>
      showBubble(
        '“I started when I was young. At first, I only wanted to play the notes correctly. Later I learned that the pauses between notes can say just as much.”',
        followUpOptions(),
        'shy',
      ),
  ],
  ['Choose music from my device', chooseLocalSong],
  ['I’ll let you play. Goodbye.', closeBubble],
];

function respondToPerformance(expression, points, line) {
  const firstVisit = shared.S.yuwandaViolinTalkDay != shared.S.day;
  if (firstVisit) {
    shared.S.yuwandaViolinTalkDay = shared.S.day;
    mood('yuwanda', points);
    shared.S.xp += 5;
  }
  setExpression(expression);
  showBubble(
    line +
      (firstVisit
        ? `\n\n♥ Yuwanda +${points} · +5 XP`
        : '\n\nYuwanda smiles and returns to her music.'),
    followUpOptions(),
    expression,
  );
}

shared.yuwandaViolinMoment = () => {
  const e = shared.yuwandaEvent;
  if (!e?.active || e.phase != 'playing') return;
  const affection = shared.S.friend.yuwanda || 0;
  setExpression(affection >= 45 ? 'loving' : 'happy');
  showBubble(
    '“Oh, hello. I come here when the academy feels a little too busy. The tree has stood here for so long… somehow, it makes every unfinished thought feel quieter.”',
    [
      [
        'That was beautiful. I could listen all afternoon.',
        () =>
          respondToPerformance(
            'loving',
            5,
            'Her expression softens. “Thank you. I think I would like that… having someone to share the music with.”',
          ),
      ],
      [
        'I didn’t know you played the violin.',
        () =>
          respondToPerformance(
            'shy',
            4,
            'Yuwanda glances down at her violin. “There are still a few things about me you haven’t discovered.”',
          ),
      ],
      [
        'May I stay here and listen for a while?',
        () =>
          respondToPerformance(
            'happy',
            3,
            '“Of course,” she replies, shifting slightly to make room beside her. The melody begins again, softer this time.',
          ),
      ],
      [
        'What inspired you to play beneath this tree?',
        () =>
          showBubble(
            '“The quiet, I think. Sometimes I cannot find the right words for what I feel. The violin lets me leave those feelings somewhere gentle.”',
            followUpOptions(),
            'calm',
          ),
      ],
    ],
    affection >= 45 ? 'loving' : 'happy',
  );
};

const closeButton = shared.$('yuwanda-bubble-close');
if (closeButton) closeButton.addEventListener('click', closeBubble);
const chooseButton = shared.$('yuwanda-choose-song');
if (chooseButton) chooseButton.addEventListener('click', chooseLocalSong);

// The performance is interactable once Yuwanda reaches the marked tree-side spot.
THINGS.push({
  n: 'Yuwanda’s violin performance',
  x: TREE_SPOT[0],
  y: TREE_SPOT[1],
  r: 112,
  area: 'forest',
  when: () => shared.yuwandaEvent?.active && shared.yuwandaEvent.phase == 'playing',
  action: 'yuwandaViolinMoment',
  verb: 'Talk to ',
});
