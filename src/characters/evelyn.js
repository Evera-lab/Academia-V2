// Evelyn sprite set: blinking idle, 8-frame walk (front, back, side), portrait and expressions.
import { pics } from '../core/state.js';
import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { tinted } from '../render/sprites.js';

const FACES = ['smile', 'surprised', 'love', 'angry', 'grumpy', 'sad', 'cry', 'teary', 'aloof'];
const WALK = [0, 1, 2, 3, 4, 5, 6, 7];
const path = (folder, k) => `assets/characters/evelyn/${folder}/evelyn_${k}.webp`;

for (const i of WALK) {
  IMG['evelyn_side' + i] = path('sprites', 'side' + i);
  IMG['evelyn_walk_front_' + i] = path('sprites', 'walk_front_' + i);
  IMG['evelyn_walk_back_' + i] = path('sprites', 'walk_back_' + i);
}
for (const i of [1, 2, 3, 4]) IMG['evelyn_idle_' + i] = path('animations', 'idle_' + i);
for (const k of FACES) IMG['evelyn_x_' + k] = path('expressions', 'x_' + k);

// Expression shown in dialogue; no argument means the neutral portrait.
shared.eface = (k) => {
  pics.evelyn.cur = (k && pics.evelyn.exp[k]) || null;
};

export function buildEvelyn(raw) {
  const P = pics.evelyn,
    T = (k) => tinted(raw['evelyn_' + k]);
  P.sides = 8;
  for (const i of WALK) P['side' + i] = T('side' + i);
  P.dnW = WALK.map((i) => T('walk_front_' + i));
  P.upW = WALK.map((i) => T('walk_back_' + i));
  P.idle = [P.down0, ...[1, 2, 3, 4].map((i) => T('idle_' + i))];
  // Draw her as tall as Arthur and Felix (528px art at the default 0.21 scale).
  for (const c of [P.down0, P.down1, P.down2, P.up0, ...WALK.map((i) => P['side' + i]), ...P.dnW, ...P.upW, ...P.idle])
    c.sc = (528 * 0.21) / 453;
  P.smooth = true; // the walk frames already move, so no extra bounce
  P.portrait.cls = 'calm';
  P.exp = {};
  for (const k of FACES) {
    const c = T('x_' + k);
    c.cls = k == 'angry' ? 'angry' : k == 'love' ? 'shy' : 'calm';
    P.exp[k] = c;
  }
}
