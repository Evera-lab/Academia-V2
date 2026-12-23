import { shared } from '../core/shared.js';
import { pics, g } from '../core/state.js';

export function tinted(img, color) {
  if (!img || typeof img.width !== 'number' || typeof img.height !== 'number') {
    throw new TypeError(
      'tinted() received a missing image. Check that the sprite key is registered in imageManifest.js and loaded before building the character.',
    );
  }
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
  const [dx, dy] = a.dir,
    n = a.t | 0,
    mv = dx || dy;
  let f = 'down0';
  if (dx) f = 'side' + (n % (set.sides || 4));
  else if (dy < 0) f = 'up0';
  let im = set[f];
  if (!dx && dy && set.dnW && a.t)
    im = (dy < 0 ? set.upW : set.dnW)[n % (dy < 0 ? set.upW : set.dnW).length];
  if (set === pics.aressaga && !mv && set.idle)
    im = set.idle[Math.floor(shared.last / 480) % set.idle.length];
  if (set === pics.yuwanda && a.playingViolin && set.violin)
    im = set.violin[Math.floor(shared.last / 260) % set.violin.length];
  else if (set === pics.yuwanda && !mv && set.idle)
    im = set.idle[Math.floor(shared.last / 620) % set.idle.length];
  if (set === pics.sora && !mv && shared.SI.act) im = shared.soraImg();
  if (set === pics.vermonte && shared.S.hero != 'vermonte' && !mv && shared.VW > 0 && shared.VN % 2)
    im = set.read;
  else if (set === pics.vermonte && !mv) im = shared.vermonteIdle(set);
  const sc = im.sc || 0.21;
  g.fillStyle = 'rgba(35,20,45,.22)';
  g.beginPath();
  g.ellipse(a.x, a.y - 1, 23, 8, 0, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(35,20,45,.25)';
  g.beginPath();
  g.ellipse(a.x, a.y - 1, 15, 5, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(a.x, a.y - Math.abs(Math.sin((a.t * Math.PI) / 2)) * 3);
  if (dx < 0) g.scale(-1, 1);
  {
    const w = im.width * sc,
      t = im.height * sc;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    if (!dx && dy && !set.dnW) stride(im, a.t, w, t);
    else g.drawImage(im, -w / 2, -t, w, t);
    g.imageSmoothingEnabled = false;
  }
  g.restore();
  if (name) {
    g.textAlign = 'center';
    g.lineWidth = 4;
    g.strokeStyle = '#1b1a33';
    g.fillStyle = '#fff';
    g.font = '14px Georgia';
    const ly = a.y - im.height * sc - 4;
    g.strokeText(name, a.x, ly);
    g.fillText(name, a.x, ly);
  }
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
