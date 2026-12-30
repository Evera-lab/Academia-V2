import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';

// The academy hall artwork is kept separate from the gameplay map data.
IMG.map = 'assets/maps/academy/css-title-bg.webp';

// Season and weather. 'auto' follows the device date (Dec–Feb is winter).
const pick = (k, list) => {
  try {
    const v = localStorage.getItem('academia-' + k);
    if (list.includes(v)) return v;
  } catch (e) {}
  return 'auto';
};
export const sky = {
  season: pick('season', ['spring', 'summer', 'autumn', 'winter']),
  weather: pick('weather', ['clear', 'rain', 'snow', 'fog']),
};
const season = () =>
  sky.season != 'auto'
    ? sky.season
    : ['winter', 'spring', 'summer', 'autumn'][(((new Date().getMonth() + 1) % 12) / 3) | 0];
export function seasonArt(img, k) {
  const SEASON = season();
  if (SEASON == 'summer' || !k) return img;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height),
    d = im.data,
    cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      g = d[i + 1],
      b = d[i + 2],
      L = 0.3 * r + 0.59 * g + 0.11 * b,
      leaf = g > b + 10 && g > r - 12;
    if (SEASON == 'winter') {
      const w =
          k *
          (leaf ? cl((L - 35) / 70) : b > r + 20 ? 0.45 * cl(L / 120) : 0.75 * cl((L - 70) / 90)),
        s = 0.72 + L / 500;
      d[i] = r + (232 * s - r) * w;
      d[i + 1] = g + (240 * s - g) * w;
      d[i + 2] = b + (252 * s - b) * w;
    } else if (leaf) {
      if (SEASON == 'autumn') {
        d[i] = Math.min(255, g * 1.25);
        d[i + 1] = g * 0.78;
        d[i + 2] = b * 0.6;
      } else {
        d[i] = r * 1.03;
        d[i + 1] = Math.min(255, g * 1.12);
        d[i + 2] = b * 0.95;
      }
    }
  }
  x.putImageData(im, 0, 0);
  return c;
}
export function seasonAir(g, t, cx, cy, w, h) {
  const SEASON = season(),
    W = sky.weather;
  const out = shared.S.area == 'forest' || shared.S.area == 'lower' || shared.S.area == 'witch' || shared.inTown() || !!shared.rooms[shared.S.area]?.season;
  if (SEASON == 'winter' && !out) {
    const v = g.createRadialGradient(
      cx + w / 2,
      cy + h / 2,
      Math.min(w, h) * 0.35,
      cx + w / 2,
      cy + h / 2,
      Math.hypot(w, h) / 2,
    );
    v.addColorStop(0, 'rgba(200,225,255,0)');
    v.addColorStop(1, 'rgba(200,225,255,.35)');
    g.fillStyle = v;
    g.fillRect(cx, cy, w, h);
  }
  if (!out) return;
  if (W == 'rain') return rain(g, t, cx, cy, w, h);
  if (W == 'fog') return fog(g, t, cx, cy, w, h);
  // 'auto' shows the season's own particles; 'snow' forces snowfall.
  const kind = W == 'snow' ? 'winter' : W == 'clear' ? 'summer' : SEASON;
  if (kind == 'summer') return;
  g.fillStyle = {
    winter: 'rgba(255,255,255,.9)',
    spring: 'rgba(255,183,205,.85)',
    autumn: 'rgba(214,116,40,.85)',
  }[kind];
  const n = kind == 'winter' ? 140 : 35,
    m = (v, q) => ((v % q) + q) % q;
  for (let i = 0; i < n; i++) {
    const px = cx + m(i * 97.3 + Math.sin(t / 900 + i) * 22 - cx, w),
      py = cy + m(i * 53.7 + t * (0.025 + (i % 5) * 0.008) - cy, h);
    g.beginPath();
    g.arc(px, py, 1.2 + (i % 3) * 0.7, 0, 7);
    g.fill();
  }
}
const wrap = (v, q) => ((v % q) + q) % q;
function rain(g, t, cx, cy, w, h) {
  g.fillStyle = 'rgba(40,60,90,.22)';
  g.fillRect(cx, cy, w, h);
  g.strokeStyle = 'rgba(190,215,255,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 180; i++) {
    const px = cx + wrap(i * 97.3 - t * 0.12 - cx, w),
      py = cy + wrap(i * 53.7 + t * (0.6 + (i % 5) * 0.05) - cy, h);
    g.moveTo(px, py);
    g.lineTo(px - 3, py + 15);
  }
  g.stroke();
}
function fog(g, t, cx, cy, w, h) {
  g.fillStyle = 'rgba(205,214,222,.3)';
  g.fillRect(cx, cy, w, h);
  for (let i = 0; i < 9; i++) {
    const r = 180 + (i % 3) * 60,
      px = cx - r + wrap(i * 263 + t * 0.012 - cx, w + 2 * r),
      py = cy + wrap(i * 149 - cy, h),
      q = g.createRadialGradient(px, py, 0, px, py, r);
    q.addColorStop(0, 'rgba(225,232,238,.35)');
    q.addColorStop(1, 'rgba(225,232,238,0)');
    g.fillStyle = q;
    g.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
}
// Night lamps in town: warm light pools plus a bright flame at each lamp.
const LAMPS = [
  [769, 262],
  [935, 262],
  [1269, 400],
  [209, 221],
  [589, 856],
  [358, 400],
  [1089, 385],
  [754, 565],
  [913, 733],
];
export function townLamps(g, n, t) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  (shared.S.area == 'lower' ? shared.LOWLAMPS : LAMPS).forEach(([x, y], i) => {
    const f = n * (1 + Math.sin(t / 180 + i * 2) * 0.04),
      glow = (px, py, r, a, sy) => {
        g.save();
        g.translate(px, py);
        g.scale(1, sy);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
        q.addColorStop(0, `rgba(255,184,90,${a * f})`);
        q.addColorStop(0.45, `rgba(255,150,60,${a * f * 0.4})`);
        q.addColorStop(1, 'rgba(255,140,50,0)');
        g.fillStyle = q;
        g.beginPath();
        g.arc(0, 0, r, 0, 7);
        g.fill();
        g.restore();
      };
    glow(x, y + 55, 150, 0.42, 0.65);
    glow(x, y, 48, 0.6, 1);
    glow(x, y, 9, 0.95, 1.3);
  });
  g.restore();
}
export function buildMap(image) {
  const c = document.createElement('canvas');
  c.width = shared.MW;
  c.height = shared.MH;
  c.getContext('2d').drawImage(image, 0, 0, shared.MW, shared.MH);
  return c;
}
