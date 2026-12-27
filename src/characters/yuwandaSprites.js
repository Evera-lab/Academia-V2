import { IMG } from '../data/imageManifest.js';

// Yuwanda sprite set: idle, violin, 4-frame walk (front, back, side), portrait and expressions.
const folder = (k) =>
  k == 'portrait' ? 'portrait' : k.startsWith('x_') ? 'expressions' : k.startsWith('walk_') ? 'sprites' : 'animations';
const img = (k) => 'assets/characters/yuwanda/' + folder(k) + '/yuwanda_' + k + '.webp';
// The loader requires a "down0" image for every character.
IMG.yuwanda_down0 = img('idle_0');
IMG.yuwanda_portrait = img('portrait');
for (let i = 0; i < 4; i++)
  for (const k of ['idle_', 'violin_', 'walk_front_', 'walk_back_', 'walk_side_'])
    IMG['yuwanda_' + k + i] = img(k + i);
for (const k of ['happy', 'shy', 'loving', 'sad', 'disappointed', 'furious'])
  IMG['yuwanda_x_' + k] = img('x_' + k);
