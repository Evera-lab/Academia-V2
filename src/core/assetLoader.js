import { shared } from './shared.js';
import { IMG } from '../data/imageManifest.js';
import { pics, reset } from './state.js';
import { buildMap, seasonArt } from '../world/seasonalMap.js';
import { NPC } from '../data/characters.js';
import { tinted } from '../render/sprites.js';
import { buildEvelyn } from '../characters/evelyn.js';
import { buildSora } from '../characters/sora.js';
import { buildYuwanda } from '../characters/yuwanda.js';
import { buildVermonte } from '../characters/vermonte.js';
import { vermonteFrames } from '../characters/vermonteFrames.js';
import { frame } from './gameLoopAndInput.js';
import { witchReady } from '../world/witchHunt.js';
import { lowerReady } from '../world/lowerTown.js';
import '../world/roaming.js';
import { houseReady } from '../world/house.js';
import { dormReady } from '../world/dorm.js';
import { cottageReady } from '../world/cottage.js';
import { interiorsReady } from '../world/interiors.js';
import { outdoorReady } from '../world/outdoor.js';

// Smoothly scales the house art down to its in-game size.
function shrink(img, scale = shared.HOUSE_SCALE) {
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

IMG.sparkle = 'assets/ui/icons/sparkle.webp';

function paint(raw) {
  pics.map = buildMap(raw.map);
  pics.town = buildMap(seasonArt(raw.town, 1));
  pics.library = buildMap(raw.library);
  pics.tunnel = seasonArt(raw.tunnel, 0.6);
  pics.forestShut = pics.forest = seasonArt(raw.forest, 1);
  {
    const c = document.createElement('canvas');
    c.width = raw.forest.width;
    c.height = raw.forest.height;
    const x = c.getContext('2d'),
      k = c.width / 1672,
      q = c.height / 941;
    x.drawImage(raw.forest, 0, 0);
    x.drawImage(raw.logPatch, 1200 * k, 520 * q, 472 * k, 200 * q);
    pics.forestOpen = seasonArt(c, 1);
  }
  if (raw.witch) pics.witch = seasonArt(raw.witch, 1);
  for (const p of shared.witchProps) pics[p.key] = seasonArt(raw[p.key], 1);
  pics.sparkle = raw.sparkle;
  if (raw.house) pics.house = shrink(raw.house);
  for (const p of shared.houseProps) pics[p.key] = shrink(raw[p.key]);
  if (raw.dorm) pics.dorm = shrink(raw.dorm, shared.DORM_SCALE);
  for (const p of shared.dormProps) pics[p.key] = shrink(raw[p.key], shared.DORM_SCALE);
  if (raw.cottage) pics.cottage = shrink(raw.cottage);
  for (const p of shared.cottageProps) pics[p.key] = shrink(raw[p.key]);
  for (const [id, r] of Object.entries(shared.rooms)) {
    const dressed = (img) => (r.season ? seasonArt(shrink(img, r.scale), 0.9) : shrink(img, r.scale));
    if (raw[id]) pics[id] = dressed(raw[id]);
    for (const p of r.props) pics[p.key] = dressed(raw[p.key]);
  }
  if (raw.lower) pics.lower = seasonArt(raw.lower, 0.9);
  for (const p of shared.lowerProps) pics[p.key] = seasonArt(raw[p.key], 0.9);
}

// Moves the loading bar each time one more image is ready.
let done = 0;
function progress(total) {
  const p = Math.round((++done / total) * 100),
    box = shared.$('loader');
  box.querySelector('progress').value = p;
  box.querySelector('b').textContent = p + '%';
}

Promise.all([witchReady, lowerReady, houseReady, dormReady, cottageReady, interiorsReady, outdoorReady]).then(() => Promise.all(
  Object.entries(IMG).map(
    ([k, src]) =>
      new Promise((ok) => {
        const i = new Image();
        i.onload = () => {
          progress(Object.keys(IMG).length);
          ok([k, i]);
        };
        i.onerror = () => {
          console.error('Missing image: ' + src);
          shared.$('loader').querySelector('span').textContent = 'Could not load ' + src + '. Please reload.';
        };
        i.src = src;
      }),
  ),
)).then((a) => {
  const raw = Object.fromEntries(a);
  paint(raw);
  // Redraw the outdoor art when the season is changed in game.
  shared.repaint = () => paint(raw);
  for (const id of ['me', 'aressaga', ...Object.keys(NPC)]) {
    pics[id] = {};
    for (const k of [
      'down0',
      'down1',
      'down2',
      'up0',
      'side0',
      'side1',
      'side2',
      'side3',
      'portrait',
    ])
      pics[id][k] = tinted(raw[id == 'me' ? k : id + '_' + k] || raw[id + '_down0']);
  }
  {
    const A = pics.aressaga;
    A.dnW = [0, 1, 2, 3].map((i) => tinted(raw['aressaga_walk_front_' + i]));
    A.upW = [0, 1, 2, 3].map((i) => tinted(raw['aressaga_walk_back_' + i]));
    A.idle = [0, 1, 2, 3].map((i) => tinted(raw['aressaga_idle_' + i]));
  }
  buildEvelyn(raw);
  buildSora(raw);
  buildYuwanda(raw);
  buildVermonte(raw);
  vermonteFrames(raw);
  reset();
  shared.menu();
  shared.$('loader').hidden = true;
  requestAnimationFrame(frame);
});
