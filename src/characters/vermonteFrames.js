import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { pics } from '../core/state.js';
import { tinted } from '../render/sprites.js';

// Vermonte: front walk, back walk and idle standing frames.
IMG.vermonte_i0 = 'assets/characters/vermonte/animations/vermonte_i0.png';
IMG.vermonte_i1 = 'assets/characters/vermonte/animations/vermonte_i1.png';
IMG.vermonte_i2 = 'assets/characters/vermonte/animations/vermonte_i2.png';
IMG.vermonte_i3 = 'assets/characters/vermonte/animations/vermonte_i3.png';
IMG.vermonte_f0 = 'assets/characters/vermonte/sprites/vermonte_f0.png';
IMG.vermonte_f1 = 'assets/characters/vermonte/sprites/vermonte_f1.png';
IMG.vermonte_f2 = 'assets/characters/vermonte/sprites/vermonte_f2.png';
IMG.vermonte_f3 = 'assets/characters/vermonte/sprites/vermonte_f3.png';
IMG.vermonte_b0 = 'assets/characters/vermonte/sprites/vermonte_b0.png';
IMG.vermonte_b1 = 'assets/characters/vermonte/sprites/vermonte_b1.png';
IMG.vermonte_b2 = 'assets/characters/vermonte/sprites/vermonte_b2.png';
IMG.vermonte_b3 = 'assets/characters/vermonte/sprites/vermonte_b3.png';
const VH = 215;
export function vermonteFrames(raw) {
  const P = pics.vermonte,
    T = (k) => {
      const c = tinted(raw['vermonte_' + k]);
      c.sc = 104 / VH; // a little under Arthur and Felix: his wider build reads large
      return c;
    },
    R = (k) => [0, 1, 2, 3].map((n) => T(k + n));
  P.dnW = R('f');
  P.upW = R('b');
  P.stand = R('i');
  P.down0 = P.down1 = P.down2 = P.stand[0];
  P.up0 = P.upW[0];
}
// Idle: a calm shift between two poses, with a short blink.
const vermonteIdle = (P) => {
  const t = performance.now() % 4800;
  return P.stand[t < 2000 ? 0 : t < 2180 ? 2 : t < 3600 ? 1 : 3];
};
shared.vermonteIdle = vermonteIdle;
