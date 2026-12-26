import { shared } from './shared.js';
import { IMG } from '../data/imageManifest.js';
import { pics, reset } from './state.js';
import { buildMap, seasonArt } from '../world/seasonalMap.js';
import { NPC } from '../data/characters.js';
import { tinted } from '../render/sprites.js';
import { buildSora } from '../characters/sora.js';
import { buildYuwanda } from '../characters/yuwanda.js';
import { buildVermonte } from '../characters/vermonte.js';
import { vermonteFrames } from '../characters/vermonteFrames.js';
import { frame } from './gameLoopAndInput.js';
import { witchReady } from '../world/witchHunt.js';
import { lowerReady } from '../world/lowerTown.js';
import '../world/roaming.js';

// Loading bar (markup in index.html).
function progress(part) {
  const n = Math.round(part * 100),
    bar = shared.$('load-bar');
  if (!bar) return;
  bar.firstElementChild.style.width = n + '%';
  bar.setAttribute('aria-valuenow', n);
  shared.$('load-num').textContent = n + '%';
  if (n == 100) shared.$('load-text').textContent = 'Preparing the academy…';
}
// A failed download is tried once more, then left blank, so one file can never freeze the game.
const load = (src, again = true) =>
  new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => {
      if (again) return ok(load(src, false));
      console.error('Missing image: ' + src);
      ok(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));
    };
    i.src = src;
  });

Promise.all([witchReady, lowerReady]).then(() => {
  const list = Object.entries(IMG);
  let done = 0;
  return Promise.all(
    list.map(async ([k, src]) => {
      const i = await load(src);
      progress(++done / list.length);
      return [k, i];
    }),
  );
}).then((a) => {
  const raw = Object.fromEntries(a);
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
  if (raw.lower) pics.lower = seasonArt(raw.lower, 0.9);
  for (const p of shared.lowerProps) pics[p.key] = seasonArt(raw[p.key], 0.9);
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
  buildSora(raw);
  buildYuwanda(raw);
  buildVermonte(raw);
  vermonteFrames(raw);
  reset();
  shared.menu();
  requestAnimationFrame(frame);
});
