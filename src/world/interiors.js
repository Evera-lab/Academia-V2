import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

// The witch's house and the Lower Town bar, both read straight from their Tiled files.
// The Dorm is the size reference. These two are drawn with bigger furniture than the Dorm,
// so each room shrinks by its own `fit` to match the characters.
const DORM = (1672 / 2560) * 1.4;
const CS = 4;
const ROOMS = {
  witchHouse: { dir: 'assets/maps/witch-house/', name: "the witch's house", from: 'witch', door: [1150, 742], r: 55, fit: 0.85 },
  bar: { dir: 'assets/maps/bar/', name: 'the Bar', from: 'lower', door: [857, 1212], r: 55, fit: 0.8 },
};
// Where you appear inside, and the spot by the front door that leads out (Tiled pixels).
const ENTRY = [1280, 1215];
const EXIT = [1280, 1275];
// The doorway is open in the art, so nothing below this line is walkable.
const DOOR_LINE = 1300;

const rooms = {};
shared.rooms = rooms;
const prop = (l, name) => (l.properties || []).some((p) => p.name === name && p.value);

async function load(id, { dir }) {
  const SCALE = rooms[id].scale;
  const res = await fetch(dir + 'map.tmj');
  if (!res.ok) throw new Error(res.status);
  const map = await res.json();
  const layers = (function flat(list) {
    return list.flatMap((l) => (l.type === 'group' ? flat(l.layers) : [l]));
  })(map.layers).filter((l) => l.visible !== false);
  const cols = Math.ceil((map.width * map.tilewidth * SCALE) / CS);
  const rows = Math.ceil((map.height * map.tileheight * SCALE) / CS);
  // Walkable = white. Every shape on a "solid" layer is painted black.
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff';
  x.fillRect(0, 0, cols, rows);
  x.fillStyle = '#000';
  x.scale(SCALE / CS, SCALE / CS);
  let n = 0;
  for (const l of layers) {
    if (l.type === 'objectgroup' && prop(l, 'solid'))
      for (const o of l.objects) {
        x.beginPath();
        if (o.polygon) o.polygon.forEach((p) => x.lineTo(o.x + p.x, o.y + p.y));
        else x.rect(o.x, o.y, o.width, o.height);
        x.fill();
      }
    if (l.type !== 'imagelayer') continue;
    if (prop(l, 'ysort')) {
      const key = id + 'Prop' + n++;
      IMG[key] = dir + l.image;
      // Optional `sortY` (Tiled pixels): the line a hero's feet must pass to be drawn in front.
      // Without it the cutout's bottom edge is used.
      const sortY = (l.properties || []).find((p) => p.name === 'sortY')?.value;
      rooms[id].props.push({ key, x: (l.offsetx || 0) * SCALE, y: (l.offsety || 0) * SCALE, sortY: sortY && sortY * SCALE });
    } else IMG[id] = dir + l.image;
  }
  x.fillRect(0, DOOR_LINE, map.width * map.tilewidth, map.height * map.tileheight);
  rooms[id].cols = cols;
  rooms[id].rows = rows;
  rooms[id].mask = x.getImageData(0, 0, cols, rows).data;
}

for (const [id, room] of Object.entries(ROOMS)) {
  const scale = DORM * room.fit;
  const at = ([px, py]) => [Math.round(px * scale), Math.round(py * scale)];
  const entry = at(ENTRY),
    exit = at(EXIT);
  AREAS[id] = { walk: [], solid: [] };
  rooms[id] = { props: [], entry, scale, w: Math.round(2560 * scale), h: Math.round(1440 * scale), mask: null };
  const [x, y] = room.door;
  THINGS.push(
    { n: room.name, x, y, r: room.r, area: room.from, action: 'go_' + id, verb: 'Enter ' },
    { n: room.name, x: exit[0], y: exit[1], r: 48, area: id, action: 'leave_' + id, verb: 'Leave ' },
  );
  shared['go_' + id] = () => travel(id, ...entry);
  shared['leave_' + id] = () => travel(room.from, x, y + 8);
}

shared.im = (px, py, area = shared.S.area) => {
  const r = rooms[area];
  if (!r?.mask) return false;
  const i = Math.floor(px / CS),
    j = Math.floor(py / CS);
  return i >= 0 && j >= 0 && i < r.cols && j < r.rows && r.mask[(j * r.cols + i) * 4] > 127;
};

// The asset loader waits for this, so the images above are registered in time.
export const interiorsReady = Promise.all(
  Object.entries(ROOMS).map(([id, room]) => load(id, room).catch((e) => console.error(id + ' map failed to load', e))),
);
