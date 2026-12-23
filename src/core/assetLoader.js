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

Promise.all(
  Object.entries(IMG).map(
    ([k, src]) =>
      new Promise((ok) => {
        const i = new Image();
        i.onload = () => ok([k, i]);
        // Always settle the load promise. A failed image should produce a useful
        // startup error instead of leaving the game on its loading screen forever.
        i.onerror = () => {
          console.error('Missing image: ' + src);
          ok([k, null]);
        };
        i.src = src;
      }),
  ),
).then((a) => {
  const raw = Object.fromEntries(a);
  const missing = a.filter(([, image]) => !image).map(([key]) => `${key}: ${IMG[key]}`);
  if (missing.length) {
    console.error('The Academia could not start because image assets failed to load:', missing);
    const modal = document.getElementById('modal');
    const box = document.getElementById('box');
    if (modal && box) {
      box.replaceChildren();
      const heading = document.createElement('h2');
      heading.textContent = 'The Academia could not load';
      const message = document.createElement('p');
      message.textContent = 'Some image files could not be loaded. Check that the file names and letter casing in assets/images match the project.\n\n' + missing.join('\n');
      box.append(heading, message);
      modal.hidden = false;
    }
    return;
  }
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
  {
    const c = buildMap(raw.lower),
      x = c.getContext('2d');
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = 'rgb(228,208,192)';
    x.fillRect(0, 0, c.width, c.height);
    pics.lower = seasonArt(c, 0.9);
  }
  // Yuwanda uses the dedicated yuwanda_new_* sprite set and is built below.
  // Do not run her through the legacy <id>_down0 sprite loader.
  for (const id of ['me', 'aressaga', ...Object.keys(NPC).filter((id) => id !== 'yuwanda')]) {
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
  pics.yuwanda = {};
  buildYuwanda(raw);
  buildVermonte(raw);
  vermonteFrames(raw);
  reset();
  shared.menu();
  requestAnimationFrame(frame);
});
