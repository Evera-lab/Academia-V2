import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goLower = goLower;
shared.leaveLower = leaveLower;

// Lower Town is read straight from the Tiled file, so a re-export only needs to replace that folder.
const DIR = 'assets/maps/lower-town/';
const ENTRY = [1076, 200]; // the "spawn" point in the Tiled file
const CS = 4;
AREAS.lower = { walk: [], solid: [] };
let mask = null,
  cols = 0,
  rows = 0;
const props = [];
shared.lowerProps = props;
shared.LOWER_ENTRY = ENTRY;
shared.lm = (x, y) => {
  const i = Math.floor(x / CS),
    j = Math.floor(y / CS);
  return !!mask && i >= 0 && j >= 0 && i < cols && j < rows && mask[j * cols + i] === 1;
};

const prop = (l, name) => (l.properties || []).some((p) => p.name === name && p.value);
// Block one Tiled polygon or rectangle in the grid, row by row.
function block(o) {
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
        mask[j * cols + i] = 0;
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
  // Walkable = the whole map, minus every shape on a "solid" layer.
  mask = new Uint8Array(cols * rows).fill(1);
  for (const l of layers) if (l.type === 'objectgroup' && prop(l, 'solid')) l.objects.forEach(block);
  let n = 0;
  for (const l of layers) {
    // collision.png is only a drawing guide for the editor.
    if (l.type !== 'imagelayer' || l.name === 'collision.png') continue;
    if (prop(l, 'ysort')) {
      const key = 'lowerProp' + n++;
      IMG[key] = DIR + l.image;
      props.push({ key, x: l.offsetx || 0, y: l.offsety || 0 });
    } else IMG.lower = DIR + l.image;
  }
}
// The asset loader waits for this, so the images above are registered in time.
export const lowerReady = load().catch((e) => console.error('Lower Town map failed to load', e));

const LOWLAMPS = [
  [697, 455],
  [637, 543],
  [1376, 468],
  [569, 795],
  [1605, 704],
  [1253, 945],
  [456, 1218],
  [724, 1218],
  [239, 578],
];
shared.LOWLAMPS = LOWLAMPS;
THINGS.push(
  { n: 'Lower Town', x: 848, y: 915, r: 70, area: 'town', action: 'goLower', verb: 'Go down to ' },
  {
    n: 'Academy Town',
    x: 863,
    y: 1400,
    r: 75,
    area: 'lower',
    action: 'leaveLower',
    verb: 'Go up to ',
  },
);
function goLower() {
  travel('lower', ...ENTRY);
}
function leaveLower() {
  travel('town', 848, 860);
}
