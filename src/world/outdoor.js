import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

// Academy Hall courtyard and Rote Island, read from their Tiled files.
// They join shared.rooms so walking, drawing and saving work like the other Tiled maps.
const CS = 4;
const OUTDOOR = {
  courtyard: { dir: 'assets/maps/academy-hall/', scale: 0.8, entry: [2240, 1360], season: true },
  rote: { dir: 'assets/maps/rote-island/', scale: 0.85, entry: [800, 1115], season: false },
};
const prop = (l, name) => (l.properties || []).some((p) => p.name === name && p.value);
const at = (id, x, y) => [Math.round(x * OUTDOOR[id].scale), Math.round(y * OUTDOOR[id].scale)];

for (const [id, o] of Object.entries(OUTDOOR)) {
  AREAS[id] = { walk: [], solid: [] };
  shared.rooms[id] = {
    props: [], mask: null, outdoor: true, season: o.season,
    scale: o.scale, entry: at(id, ...o.entry),
    w: Math.round(2560 * o.scale), h: Math.round(1440 * o.scale),
  };
}

async function load(id, { dir, scale }) {
  const res = await fetch(dir + 'map.tmj');
  if (!res.ok) throw new Error(res.status);
  const map = await res.json();
  const room = shared.rooms[id];
  const c = document.createElement('canvas');
  c.width = Math.ceil(room.w / CS);
  c.height = Math.ceil(room.h / CS);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#000';
  g.scale(scale / CS, scale / CS);
  let n = 0;
  for (const l of map.layers) {
    if (l.visible === false) continue;
    if (l.type === 'objectgroup' && prop(l, 'solid'))
      for (const s of l.objects) {
        g.beginPath();
        if (s.polygon) s.polygon.forEach((p) => g.lineTo(s.x + p.x, s.y + p.y));
        else g.rect(s.x, s.y, s.width, s.height);
        g.fill();
      }
    if (l.type !== 'imagelayer') continue;
    const x = (l.offsetx || 0) * scale,
      y = (l.offsety || 0) * scale;
    if (prop(l, 'ysort')) {
      const key = id + 'Prop' + n++;
      IMG[key] = dir + l.image;
      room.props.push({ key, x, y });
    } else IMG[id] = dir + l.image;
  }
  // The loader shrinks the cutouts and the base art by the same factor as the other rooms.
  room.cols = c.width;
  room.rows = c.height;
  room.mask = g.getImageData(0, 0, c.width, c.height).data;
}

// Upper Town west road <-> Academy Hall, Academy door -> indoor Academy, Lower Town dock <-> Rote.
const gate = at('courtyard', 2320, 1360),
  door = at('courtyard', 1280, 400),
  pier = at('rote', 700, 1180);
THINGS.push(
  { n: 'Academy Hall', x: 170, y: 565, r: 55, area: 'town', action: 'go_courtyard', verb: 'Walk to ' },
  { n: 'the Upper Town', x: gate[0], y: gate[1], r: 70, area: 'courtyard', action: 'leave_courtyard', verb: 'Return to ' },
  { n: 'the Academy', x: door[0], y: door[1], r: 70, area: 'courtyard', action: 'goHall', verb: 'Enter ' },
  { n: 'Rote Island', x: 1960, y: 1285, r: 90, area: 'lower', action: 'go_rote', verb: 'Take the boat to ' },
  { n: 'Lower Town', x: pier[0], y: pier[1], r: 80, area: 'rote', action: 'leave_rote', verb: 'Sail back to ' },
);
shared.go_courtyard = () => travel('courtyard', ...shared.rooms.courtyard.entry);
shared.leave_courtyard = () => travel('town', 230, 570);
shared.go_rote = () => travel('rote', ...shared.rooms.rote.entry);
shared.leave_rote = () => travel('lower', 1930, 1270);

export const outdoorReady = Promise.all(
  Object.entries(OUTDOOR).map(([id, o]) => load(id, o).catch((e) => console.error(id + ' map failed to load', e))),
);
