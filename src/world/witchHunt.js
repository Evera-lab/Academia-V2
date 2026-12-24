import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goWitch = goWitch;
shared.leaveWitch = leaveWitch;

// Witch Hunt: east of the Ancient Forest, reached after the fallen log is cleared.
// The map is read straight from the Tiled file, so a re-export only needs to replace that folder.
const DIR = 'assets/maps/witch-hunt/';
const ENTRY = [150, 1258];
const CS = 4;
AREAS.witch = { walk: [], solid: [] };
let mask = null,
  cols = 0,
  rows = 0;
const props = [];
shared.witchProps = props;
shared.WITCH_ENTRY = ENTRY;
shared.wm = (x, y) => {
  const i = Math.floor(x / CS),
    j = Math.floor(y / CS);
  return !!mask && i >= 0 && j >= 0 && i < cols && j < rows && mask[j * cols + i] === 1;
};

const prop = (l, name) => (l.properties || []).some((p) => p.name === name && p.value);
// Paint one Tiled shape (polygon or rectangle) into the grid, row by row.
function fill(o, value) {
  const pts = (
    o.polygon || [
      { x: 0, y: 0 },
      { x: o.width, y: 0 },
      { x: o.width, y: o.height },
      { x: 0, y: o.height },
    ]
  ).map((p) => [o.x + p.x, o.y + p.y]);
  for (let j = 0; j < rows; j++) {
    const y = (j + 0.5) * CS,
      xs = [];
    pts.forEach(([ax, ay], n) => {
      const [bx, by] = pts[(n + 1) % pts.length];
      if (ay > y != by > y) xs.push(ax + ((bx - ax) * (y - ay)) / (by - ay));
    });
    xs.sort((a, b) => a - b);
    for (let n = 0; n + 1 < xs.length; n += 2)
      for (let i = Math.max(0, Math.ceil(xs[n] / CS - 0.5)); i < cols && (i + 0.5) * CS < xs[n + 1]; i++)
        mask[j * cols + i] = value;
  }
}

async function load() {
  const res = await fetch(DIR + 'map.tmj');
  if (!res.ok) throw new Error(res.status);
  const map = await res.json();
  const layers = (function flat(list) {
    return list.flatMap((l) => (l.type === 'group' ? flat(l.layers) : [l]));
  })(map.layers).filter((l) => l.visible !== false);
  cols = Math.ceil((map.width * map.tilewidth) / CS);
  rows = Math.ceil((map.height * map.tileheight) / CS);
  mask = new Uint8Array(cols * rows);
  // Walkable = inside a "path" layer and outside every "solid" layer.
  for (const [flag, value] of [
    ['path', 1],
    ['solid', 0],
  ])
    for (const l of layers)
      if (l.type === 'objectgroup' && prop(l, flag)) l.objects.forEach((o) => fill(o, value));
  let n = 0;
  for (const l of layers) {
    if (l.type !== 'imagelayer') continue;
    if (prop(l, 'ysort')) {
      const key = 'witchProp' + n++;
      IMG[key] = DIR + l.image;
      props.push({ key, x: l.offsetx || 0, y: l.offsety || 0 });
    } else IMG.witch = DIR + l.image;
  }
}
// The asset loader waits for this, so the images above are registered in time.
export const witchReady = load().catch((e) => console.error('Witch Hunt map failed to load', e));

THINGS.push({
  n: 'the Ancient Forest',
  x: 45,
  y: 1325,
  r: 80,
  area: 'witch',
  action: 'leaveWitch',
  verb: 'Go back to ',
});
function goWitch() {
  travel('witch', ...ENTRY);
}
function leaveWitch() {
  travel('forest', 1590, 572);
}
