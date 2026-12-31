import { shared } from '../core/shared.js';
import { pics } from '../core/state.js';
import { book } from './bookShell.js';

shared.worldMap = worldMap;

const W = 1200,
  H = 720;
// area: [name, x, y, landmark, travel function, note, shown only while you are inside]
const PLACES = {
  hall: ['Academy', 330, 470, 'castle', 'goHall', 'Classrooms, the great globe and your first quests.'],
  courtyard: ['Academy Hall', 190, 330, 'gate', 'go_courtyard', 'The courtyard west of the Upper Town.'],
  town: ['Town', 540, 390, 'houses', 'goTown', 'Upper Town. Roads lead everywhere from here.'],
  library: ['Library', 390, 275, 'library', 'goLibrary', 'Quiet shelves in the north-west house.'],
  tunnel: ['Tunnel', 560, 235, 'cave', 'goTunnel', 'The arched passage north of town.'],
  forest: ['Ancient Forest', 395, 125, 'woods', 'goForest', 'Old trees beyond the tunnel.'],
  witch: ['Witch Hunt', 710, 125, 'ruin', 'goWitch', 'A trail that opens once the fallen log is cleared.'],
  witchHouse: ["Witch's House", 850, 205, 'hut', 'go_witchHouse', 'Something is brewing.', true],
  lower: ['Lower Town', 710, 505, 'harbour', 'goLower', 'Lanterns, homes and the dock.'],
  bar: ['Lower Town Bar', 610, 610, 'hut', 'go_bar', 'Warm light and low voices.', true],
  house: ['Lower Town House', 820, 405, 'hut', 'goHouse', 'A home in Lower Town.', true],
  cottage: ['Lower Town Cottage', 800, 620, 'hut', 'goCottage', 'A small cottage by the road.', true],
  dorm: ['Dorm', 880, 480, 'hut', 'goDorm', 'Student rooms.', true],
  rote: ['Rote Island', 1030, 575, 'isle', 'go_rote', 'Across the water. Take the boat from Lower Town.'],
};
const ROADS = [
  ['hall', 'town'], ['hall', 'courtyard'], ['courtyard', 'town'], ['town', 'library'], ['town', 'tunnel'],
  ['tunnel', 'forest'], ['forest', 'witch'], ['witch', 'witchHouse'], ['town', 'lower'], ['lower', 'bar'],
  ['lower', 'house'], ['lower', 'cottage'], ['lower', 'dorm'], ['lower', 'rote', 'sea'],
];

// ---- artwork: everything below is drawn in code, so the map needs no image files.
const MARKS = {
  castle: '<path class="w" d="M-38 18V-14h10v-20l8-14 8 14v14h24v-14l8-14 8 14v20h10v32z"/><path class="r" d="M-14-20L0-44l14 24z"/><path class="w" d="M-12-20h24v38h-24z"/><path class="d" d="M-6 18V6q6-9 12 0v12z"/>',
  gate: '<path class="w" d="M-34 18v-38h16v38zM18 18v-38h16v38z"/><path class="w" d="M-18-14q18-22 36 0v10q-18-18-36 0z"/><path class="r" d="M-37-20l11-18 11 18zM15-20l11-18 11 18z"/>',
  houses: '<path class="w" d="M-38 18V-8h24v26zM14 18V-4h24v22zM-12 18v-40h24v40z"/><path class="r" d="M-42-8l16-16 16 16zM10-4l16-15 16 15zM-16-22L0-42l16 20z"/><path class="d" d="M-4 18V4h8v14z"/>',
  library: '<path class="w" d="M-30 18v-30h60v30z"/><path class="r" d="M-36-12L0-36l36 24z"/><path class="d" d="M-22 18V-4h7v22zM-4 18V-4h8v22zM15 18V-4h7v22z"/>',
  cave: '<path class="s" d="M-42 18q8-52 42-52t42 52z"/><path class="d" d="M-17 18q0-32 17-32t17 32z"/>',
  woods: '<path class="t" d="M-28-30l-17 34h9l-10 16h36L-20 4h9zM4-42l-19 38h9l-12 22h44L14-4h9zM32-26L18 4h8l-9 16h32L40 4h7z"/>',
  ruin: '<path class="s" d="M-32 18v-34l8-6 6 8v32zM18 18v-42l8 6 6-4v40z"/><path class="t" d="M-6-34l-16 32h32z"/><path class="r" d="M-6 20q-12-10 3-24 0 9 8 11 6 9-11 13z"/>',
  hut: '<path class="w" d="M-20 16V-4h40v20z"/><path class="r" d="M-26-4L0-28 26-4z"/><path class="d" d="M-5 16V4h10v12z"/>',
  harbour: '<path class="w" d="M-38 14v-24h22v24zM-10 14v-32h22v32z"/><path class="r" d="M-42-10l15-15 15 15zM-14-18L1-35l15 17z"/><path class="d" d="M16 14h28v6H16zM20 20v8M38 20v8M30 14v-34"/><path class="r" d="M30-20l14 7-14 6z"/>',
  isle: '<path class="s" d="M-48 18q20-26 48-24t48 24z"/><path class="d" d="M0 2q-2-20 6-32" fill="none"/><path class="t" d="M6-30q-22-10-28 8 14-10 28-4zm0 0q22-12 30 8-16-12-30-4zm0 0q-4-18-20-18 14 4 17 18z"/>',
};
function artwork() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sea = 'M1200 250C1080 290 1110 390 960 430S870 560 900 620 830 690 850 720H1200Z';
  const near = (x, y) =>
    Object.values(PLACES).some(([, px, py]) => Math.hypot(px - x, py + 10 - y) < 80) ||
    ROADS.some(([a, b]) => {
      const [, ax, ay] = PLACES[a],
        [, bx, by] = PLACES[b],
        t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      return Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y) < 30;
    });
  let deco = '';
  // Trees gather in the north and south-west, mountains along the top and west edge.
  for (const [cx, cy, rx, ry, n] of [[300, 150, 230, 110, 70], [170, 610, 150, 80, 34], [640, 150, 260, 90, 34], [470, 610, 100, 70, 14], [800, 320, 110, 60, 14]])
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() * 2 - 1) * rx,
        y = cy + (rnd() * 2 - 1) * ry;
      if (!near(x, y)) deco += `<use href="#tree" x="${x | 0}" y="${y | 0}"/>`;
    }
  for (const [x, y, s] of [[90, 150, 1.3], [145, 175, 0.9], [70, 240, 1], [880, 90, 1.4], [945, 115, 1], [1010, 80, 1.2], [215, 70, 0.9], [1080, 140, 0.9], [95, 480, 1], [130, 510, 0.7]])
    deco += `<use href="#peak" transform="translate(${x} ${y}) scale(${s})"/>`;
  for (let i = 0; i < 26; i++) {
    const x = 940 + rnd() * 230,
      y = 330 + rnd() * 360;
    if (x + y > 1420 && Math.hypot(x - 1030, y - 580) > 90) deco += `<use href="#wave" x="${x | 0}" y="${y | 0}"/>`;
  }
  const roads = ROADS.map(([a, b, kind]) => {
    const [, ax, ay] = PLACES[a],
      [, bx, by] = PLACES[b],
      mx = (ax + bx) / 2 + (by - ay) * 0.14,
      my = (ay + by) / 2 - (bx - ax) * 0.14;
    return `<path class="road ${kind || ''}" d="M${ax} ${ay + 16}Q${mx} ${my + 16} ${bx} ${by + 16}"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
<g id="tree"><path fill="#a9a56e" d="M0-18L-11 6h22z"/><path fill="none" d="M0 6v6"/></g>
<g id="peak"><path fill="#cdb184" d="M-48 30L0-42l48 72z"/><path fill="#fbf4df" d="M-14-21L0-42l14 21-8-5-6 8-6-8z"/></g>
<g id="wave"><path fill="none" opacity=".6" d="M-14 0q7-7 14 0t14 0"/></g></defs>
<path class="water" d="${sea}"/><path class="water" d="M250 0C240 90 160 150 190 240S120 390 0 400v26C150 420 225 330 215 245S270 90 278 0z"/>
<ellipse class="land" cx="1030" cy="590" rx="85" ry="45"/>${deco}${roads}
<g transform="translate(95 645)" class="rose"><circle r="44"/><path d="M0-56L9-9 56 0 9 9 0 56-9 9-56 0-9-9z"/><text y="-62">N</text></g></svg>`;
}

const here = () => shared.S.area || 'hall';
export function thumb(c, a, dot) {
  const g = c.getContext('2d'),
    w = a == 'tunnel' ? 806 : a == 'witch' ? 2560 : a == 'lower' ? 2160 : shared.rooms[a] ? shared.rooms[a].w : a == 'dorm' ? 2341 : 1672,
    h = a == 'tunnel' ? 768 : a == 'witch' || a == 'lower' ? 1440 : shared.rooms[a] ? shared.rooms[a].h : a == 'dorm' ? 1317 : 941,
    k = Math.min(c.width / w, c.height / h),
    img = pics[a == 'hall' ? 'map' : a];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#1b1a2e';
  g.fillRect(0, 0, c.width, c.height);
  if (!img) return;
  g.setTransform(k, 0, 0, k, (c.width - w * k) / 2, (c.height - h * k) / 2);
  if (a == 'tunnel') g.drawImage(img, -176, 0, 1152, 768);
  else if (a == 'library') g.drawImage(img, 130, 0, 1412, 941);
  else g.drawImage(img, 0, 0, w, h);
  if (dot) {
    g.fillStyle = '#ff3b3b';
    g.strokeStyle = '#fff';
    g.lineWidth = 2 / k;
    g.beginPath();
    g.arc(shared.S.x, shared.S.y, 4 / k, 0, 7);
    g.fill();
    g.stroke();
  }
}

function worldMap() {
  const page = book('map', 'worldmap'),
    scroller = shared.el('div', 'mapscroll'),
    sheet = shared.el('div', 'sheetmap'),
    card = shared.el('aside', 'mapcard');
  sheet.innerHTML = artwork();
  card.setAttribute('aria-live', 'polite');
  const pins = {};
  const found = [];

  const select = (a) => {
    const [name, , , , go, note] = PLACES[a],
      locked = a == 'witch' && !shared.S.logGone;
    for (const [k, p] of Object.entries(pins)) p.classList.toggle('sel', k == a);
    card.innerHTML = '';
    const c = document.createElement('canvas');
    c.width = 352;
    c.height = 200;
    if (!locked) thumb(c, a, a == here());
    else {
      const g = c.getContext('2d');
      g.fillStyle = '#3b3550';
      g.fillRect(0, 0, 352, 200);
      g.fillStyle = '#cfc6e6';
      g.font = '700 72px Georgia';
      g.textAlign = 'center';
      g.fillText('?', 176, 126);
    }
    const travel = shared.el('button', 'go', a == here() ? 'You are here' : locked ? 'Locked' : 'Travel');
    travel.disabled = locked || a == here();
    travel.onclick = () => {
      shared.resume();
      shared[go]();
    };
    const txt = shared.el('div');
    txt.append(shared.el('h3', '', locked ? 'Unknown path' : name), shared.el('p', '', locked ? 'Something blocks the way through the Ancient Forest.' : note));
    card.append(c, txt, travel);
  };

  for (const [a, [name, x, y, mark, , , inside]] of Object.entries(PLACES)) {
    // Small interiors only appear while you are standing in them.
    if (inside && here() != a) continue;
    const locked = a == 'witch' && !shared.S.logGone,
      pin = shared.el('button', 'pin' + (a == here() ? ' here' : '') + (locked ? ' locked' : ''));
    if (!locked) found.push(a);
    pin.style.left = (x / W) * 100 + '%';
    pin.style.top = (y / H) * 100 + '%';
    pin.innerHTML = `<svg viewBox="-52 -48 104 80" aria-hidden="true">${MARKS[mark]}</svg>`;
    pin.append(shared.el('span', '', locked ? '???' : name));
    if (a == here()) {
      const me = new Image();
      me.src = pics[shared.S.hero || 'me'].portrait.toDataURL();
      me.alt = 'You are here';
      me.className = 'you';
      pin.append(me);
    }
    pin.onclick = () => select(a);
    pins[a] = pin;
    sheet.append(pin);
  }
  scroller.append(sheet);
  const count = shared.el('div', 'mapcount', 'Places on your map: ' + found.length);
  const wrap = shared.el('div', 'mapwrap');
  wrap.append(scroller, count);
  page.append(wrap, card);
  const start = pins[here()] ? here() : 'town';
  select(start);
  pins[start].focus({ preventScroll: true });
  // On narrow screens the sheet scrolls sideways: centre it on the player.
  scroller.scrollLeft = (PLACES[start][1] / W) * sheet.offsetWidth - scroller.clientWidth / 2;
}

setInterval(() => {
  if (!shared.$('hud').hidden) thumb(shared.$('mini'), here(), true);
}, 200);
shared.$('mapb').onclick = shared.$('wmb').onclick = () => shared.run && worldMap();
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() != 'm' || e.repeat || e.ctrlKey || e.metaKey || !shared.started) return;
  if (/INPUT|TEXTAREA/.test(e.target.tagName || '') || !shared.$('learn').hidden) return;
  if (shared.run) worldMap();
  else if (shared.$('box').classList.contains('worldmap')) shared.resume();
});
