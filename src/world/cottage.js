import { shared } from '../core/shared.js';
import { IMG } from '../data/imageManifest.js';
import { AREAS, travel } from './townAndTravel.js';
import { THINGS } from '../data/readableObjects.js';

shared.goCottage = goCottage;
shared.leaveCottage = leaveCottage;

// Cottage interior, read from its Tiled file. The entrance is the house with the striped awning
// in the south-west of Lower Town.
const DIR = 'assets/maps/cottage/';
// Drawn at the same 1672px width as the other maps, so furniture matches the characters.
const SCALE = 1672 / 2560;
const ENTRY = [995, 815];
const CS = 4;
AREAS.cottage = { walk: [], solid: [] };
shared.COTTAGE_ENTRY = ENTRY;
const props = [];
shared.cottageProps = props;
let mask = null,
  cols = 0,
  rows = 0;
shared.cm = (x, y) => {
  const i = Math.floor(x / CS),
    j = Math.floor(y / CS);
  return !!mask && i >= 0 && j >= 0 && i < cols && j < rows && mask[(j * cols + i) * 4] > 127;
};

const prop = (l, name) => (l.properties || []).some((p) => p.name === name && p.value);

async function load() {
  const res = await fetch(DIR + 'map.tmj');
  if (!res.ok) throw new Error(res.status);
  const map = await res.json();
  const layers = (function flat(list) {
    return list.flatMap((l) => (l.type === 'group' ? flat(l.layers) : [l]));
  })(map.layers).filter((l) => l.visible !== false);
  cols = Math.ceil((map.width * map.tilewidth * SCALE) / CS);
  rows = Math.ceil((map.height * map.tileheight * SCALE) / CS);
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
      const key = 'cottageProp' + n++;
      IMG[key] = DIR + l.image;
      props.push({ key, x: (l.offsetx || 0) * SCALE, y: (l.offsety || 0) * SCALE });
    } else IMG.cottage = DIR + l.image;
  }
  // The front doorway is open in the art, so stop the hero from walking out below the house.
  x.fillRect(0, 1345, map.width * map.tilewidth, map.height * map.tileheight - 1345);
  mask = x.getImageData(0, 0, cols, rows).data;
}
// The asset loader waits for this, so the images above are registered in time.
export const cottageReady = load().catch((e) => console.error('Cottage map failed to load', e));

THINGS.push(
  { n: 'the cottage', x: 185, y: 1072, r: 50, area: 'lower', action: 'goCottage', verb: 'Enter ' },
  { n: 'the cottage', x: 995, y: 862, r: 40, area: 'cottage', action: 'leaveCottage', verb: 'Leave ' },
);
function goCottage() {
  travel('cottage', ...ENTRY);
}
function leaveCottage() {
  travel('lower', 185, 1090);
}
