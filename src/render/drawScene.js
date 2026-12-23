import { shared } from '../core/shared.js';
import { cv, pics, g } from '../core/state.js';
import { PROPS, FPROPS, LPROPS, TPROPS } from '../world/mapLayout.js';
import { folk } from '../world/townAndTravel.js';
import { actor } from './sprites.js';
import { NPC } from '../data/characters.js';
import { seasonAir, townLamps } from '../world/seasonalMap.js';

export function draw() {
  const W = cv.clientWidth,
    H = cv.clientHeight,
    r = devicePixelRatio || 1;
  if ((cv.width != W * r) | 0 || (cv.height != H * r) | 0) {
    cv.width = W * r;
    cv.height = H * r;
  }
  // Follow camera: zoom in on small screens, glide after the hero, stay inside the map
  const base = Math.max(W / shared.MW, H / shared.MH),
    sm = Math.min(W, H),
    z = sm <= 600 ? Math.max(base, sm / 480) : base,
    vw = W / z,
    vh = H / z;
  const nt = performance.now(),
    cd = Math.min(0.1, (nt - (draw._t || nt)) / 1000);
  draw._t = nt;
  const fx = shared.S.x,
    fy = shared.S.y - 55,
    ak = (shared.S.area || '') + (shared.inTown() ? 't' : 'm');
  if (!draw._p || draw._a != ak || Math.hypot(fx - draw._p[0], fy - draw._p[1]) > 600) {
    draw._p = [fx, fy];
    draw._a = ak;
  } else {
    const k = 1 - Math.exp(-cd * 6);
    draw._p[0] += (fx - draw._p[0]) * k;
    draw._p[1] += (fy - draw._p[1]) * k;
  }
  let cx =
      vw >= shared.MW
        ? (shared.MW - vw) / 2
        : Math.max(0, Math.min(shared.MW - vw, draw._p[0] - vw / 2)),
    cy =
      vh >= shared.MH
        ? (shared.MH - vh) / 2
        : Math.max(0, Math.min(shared.MH - vh, draw._p[1] - vh / 2));
  cx = Math.round(cx * z * r) / (z * r);
  cy = Math.round(cy * z * r) / (z * r);
  shared.cam = { z, cx, cy };
  if (pics.forestOpen) pics.forest = shared.S.logGone ? pics.forestOpen : pics.forestShut;
  g.setTransform(r * z, 0, 0, r * z, -cx * r * z, -cy * r * z);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  if (shared.S.area == 'tunnel') {
    g.fillStyle = '#000';
    g.fillRect(cx - 100, cy - 100, vw + 200, vh + 200);
    g.drawImage(pics.tunnel, -176, 0, 1152, 768);
  } else if (shared.S.area == 'lower') {
    g.drawImage(pics.lower, 0, 0, 1672, 941);
  } else if (shared.S.area == 'cottage') {
    g.drawImage(pics.cottage, 0, 0, 1120, 896);
  } else if (shared.S.area == 'forest') {
    g.fillStyle = '#000';
    g.fillRect(cx - 100, cy - 100, vw + 200, vh + 200);
    g.drawImage(pics.forest, 0, 0, 1672, 941);
  } else if (shared.S.area == 'library') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, shared.MW, shared.MH);
    g.drawImage(pics.library, 130, 0, 1412, shared.MH);
  } else g.drawImage(shared.inTown() ? pics.town : pics.map, 0, 0, shared.MW, shared.MH);
  g.imageSmoothingEnabled = false;
  if (shared.mark) {
    const p = 1 + Math.sin(shared.last / 160) * 0.18;
    g.strokeStyle = 'rgba(255,224,138,.95)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(shared.mark[0], shared.mark[1], 16 * p, 7 * p, 0, 0, 7);
    g.stroke();
    g.fillStyle = 'rgba(255,224,138,.35)';
    g.fill();
  }
  const list = PROPS.map(([y, p]) => [
    y,
    () => {
      g.save();
      g.beginPath();
      if (p.length >= 2) g.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.clip();
      g.drawImage(pics.map, 0, 0, shared.MW, shared.MH);
      g.restore();
    },
  ]);
  for (const [y, p] of shared.S.area == 'forest'
    ? FPROPS
    : shared.S.area == 'lower'
      ? LPROPS
      : shared.inTown()
        ? TPROPS
        : [])
    list.push([
      y,
      () => {
        g.save();
        g.beginPath();
        for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
        g.clip();
        const X = p.filter((_, i) => !(i % 2)),
          Y = p.filter((_, i) => i % 2),
          x0 = Math.min(...X),
          y0 = Math.min(...Y),
          w = Math.max(...X) - x0 || 1,
          h = Math.max(...Y) - y0 || 1,
          I = pics[shared.S.area],
          kx = I.width / 1672,
          ky = I.height / 941;
        g.drawImage(I, x0 * kx, y0 * ky, w * kx, h * ky, x0, y0, w, h);
        g.restore();
      },
    ]);
  for (const id in folk())
    list.push([
      shared.people[id].y,
      () => actor(shared.people[id], pics[id], NPC[id]?.name || characterName(id)),
    ]);
  for (const t of shared.LT())
    list.push([
      2000,
      () => {
        g.fillStyle = '#ffe08a';
        g.strokeStyle = '#1b1a33';
        g.lineWidth = 4;
        g.font = '18px Georgia';
        g.textAlign = 'center';
        const y = t.y - 45 + Math.sin(shared.last / 300) * 3;
        g.strokeText('✦', t.x, y);
        g.fillText('✦', t.x, y);
      },
    ]);
  // Clearly mark the existing right-side town house used as the cottage entrance.
  if (shared.inTown()) {
    list.push([
      285,
      () => {
        const x = 1226, y = 285, pulse = 1 + Math.sin(shared.last / 220) * 0.06;
        g.save();
        g.translate(x, y);
        g.scale(pulse, pulse);
        g.fillStyle = 'rgba(24, 20, 34, .94)';
        g.strokeStyle = '#f4d58a';
        g.lineWidth = 3;
        g.beginPath();
        g.roundRect(-72, -82, 144, 34, 8);
        g.fill();
        g.stroke();
        g.fillStyle = '#ffe8ad';
        g.font = 'bold 17px Georgia';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('COTTAGE', 0, -65);
        g.fillStyle = '#ffe08a';
        g.font = 'bold 26px Georgia';
        g.fillText('↓', 0, -26);
        g.restore();
      },
    ]);
  }
  const hero = shared.S.hero || 'me';
  list.push([
    shared.S.y,
    () => actor({ ...shared.me, x: shared.S.x, y: shared.S.y }, pics[hero], characterName(hero)),
  ]);
  list.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
  seasonAir(g, shared.last, cx, cy, vw, vh);
  const h = shared.S.min / 60,
    night = Math.max(0, Math.min(1, Math.max(h - 17, 7 - h) / 3)),
    dark = night * (shared.inTown() || shared.S.area == 'lower' ? 0.55 : 1);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = `rgb(${255 - 140 * dark},${255 - 132 * dark},${255 - 64 * dark})`;
  g.fillRect(cx, cy, vw, vh);
  g.globalCompositeOperation = 'source-over';
  if ((shared.inTown() || shared.S.area == 'lower') && night) townLamps(g, night, shared.last);
}
export function characterName(id) {
  return id == 'me' ? 'New student' : id == 'aressaga' ? 'Aressaga' : NPC[id].name;
}
