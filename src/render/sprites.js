import { shared } from '../core/shared.js';
import { pics, g } from '../core/state.js';
import { NPCS } from '../data/npcs.js';
import { animate } from '../npc/animator.js';

export function tinted(img, color) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  if (color) {
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0);
  }
  return c;
}
export function actor(a, set, name) {
  // Special poses that depend on game state.
  let pose = null;
  const id = Object.keys(pics).find((k) => pics[k] === set),
    art = NPCS[id]?.poses?.[a.state]; // path into the sprite set, e.g. 'pose.book'
  if (art) pose = art.split('.').reduce((o, k) => o?.[k], set);
  if (set === pics.sora && shared.SI.act) pose = shared.soraImg();
  const
    v = animate(id, a, set, performance.now(), pose),
    im = v.image,
    sc = v.scale,
    [ax, ay] = v.anchor;
  g.fillStyle = 'rgba(35,20,45,.22)';
  g.beginPath();
  g.ellipse(a.x, a.y - 1, 23, 8, 0, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(35,20,45,.25)';
  g.beginPath();
  g.ellipse(a.x, a.y - 1, 15, 5, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(a.x, a.y - (set.smooth ? 0 : Math.abs(Math.sin((a.t * Math.PI) / 2)) * 3));
  if (v.flip) g.scale(-1, 1);
  {
    const w = im.width * sc,
      t = im.height * sc;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (v.stride) stride(im, a.t, w, t);
    else g.drawImage(im, -w * ax, -t * ay, w, t);
    g.imageSmoothingEnabled = false;
  }
  g.restore();
  if (a.play) musicNotes(a);
  if (name) {
    g.textAlign = 'center';
    g.lineWidth = 4;
    g.strokeStyle = '#1b1a33';
    g.fillStyle = '#fff';
    g.font = '14px Georgia';
    const ly = a.y - im.height * sc * ay - 4;
    g.strokeText(name, a.x, ly);
    g.fillText(name, a.x, ly);
  }
}
// Notes drifting up while someone plays an instrument.
function musicNotes(a) {
  const t = performance.now() / 2400;
  g.save();
  g.textAlign = 'center';
  g.font = '18px Georgia';
  g.lineWidth = 3;
  g.strokeStyle = '#1b1a33';
  g.fillStyle = '#ffe08a';
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1,
      x = a.x + 34 + k * 26 + Math.sin(k * 9) * 5,
      y = a.y - 70 - k * 55;
    g.globalAlpha = 1 - k;
    g.strokeText(i % 2 ? '♫' : '♪', x, y);
    g.fillText(i % 2 ? '♫' : '♪', x, y);
  }
  g.restore();
}
// Front/back walk: the sprites have no step frames, so lift each leg in turn and sway the body.
function stride(img, time, w, t) {
  const s = Math.sin((time * Math.PI) / 2),
    sw = img.width,
    sh = img.height,
    cut = sh * 0.78,
    k = t / sh;
  g.rotate(s * 0.03);
  [Math.max(0, s), Math.max(0, -s)].forEach((lift, i) =>
    g.drawImage(
      img,
      (i * sw) / 2,
      cut,
      sw / 2,
      sh - cut,
      -w / 2 + (i * w) / 2,
      -t + cut * k - lift * 7,
      w / 2,
      (sh - cut) * k,
    ),
  );
  g.drawImage(img, 0, 0, sw, cut, -w / 2, -t, w, cut * k + 0.5);
}
