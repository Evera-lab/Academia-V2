// Sprite animation controller: turns an actor's state into the frame to draw.
// Actor: { dir: [dx, dy], t: walk phase, face?: 'front'|'back'|'left'|'right', play?: bool }
import { NPCS } from '../data/npcs.js';

export function timeline(steps, now) {
  let t = now % steps.reduce((sum, s) => sum + s[1], 0);
  for (const [frame, ms] of steps) {
    if (t < ms) return frame;
    t -= ms;
  }
  return steps[0][0];
}

export const facing = ([dx, dy], rest = 'front') =>
  dx ? (dx < 0 ? 'left' : 'right') : dy ? (dy < 0 ? 'back' : 'front') : rest;

// override: a special pose (reading, fidgeting) that replaces the standing frame.
export function animate(id, a, set, now, override) {
  const cfg = NPCS[id]?.anim || {},
    moving = !!(a.dir[0] || a.dir[1]),
    face = facing(a.dir, a.face),
    side = face == 'left' || face == 'right',
    n = (a.t * (cfg.walkRate || 1)) | 0;
  let image = face == 'back' ? set.up0 : set.down0,
    stride = false;
  if (side) image = set['side' + (moving ? n % (set.sides || 4) : 0)];
  else if (moving) {
    const walk = face == 'back' ? set.upW : set.dnW;
    if (walk && a.t) image = walk[n % walk.length];
    stride = !set.dnW;
  }
  if (!moving) {
    const frames = set[cfg.idleSet || 'idle'];
    if (override) image = override;
    else if (face == 'front') {
      if (a.play && cfg.play) image = set.violin[timeline(cfg.play, now)];
      else if (cfg.idle && frames) image = frames[timeline(cfg.idle, now)];
    }
  }
  return {
    image,
    stride,
    state: moving ? 'walk' : 'idle',
    face,
    flip: face == 'left',
    scale: (image.sc || 0.21) * (cfg.scale || 1),
    anchor: cfg.anchor || [0.5, 1],
  };
}

// For artwork delivered as one sheet: cuts it into frameWidth x frameHeight canvases, row by row.
export function sliceSheet(sheet, frameWidth, frameHeight, scale) {
  const out = [];
  for (let y = 0; y + frameHeight <= sheet.height; y += frameHeight)
    for (let x = 0; x + frameWidth <= sheet.width; x += frameWidth) {
      const c = document.createElement('canvas');
      c.width = frameWidth;
      c.height = frameHeight;
      c.sc = scale;
      c.getContext('2d').drawImage(sheet, x, y, frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);
      out.push(c);
    }
  return out;
}
