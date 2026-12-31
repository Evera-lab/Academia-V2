// New Year event: The Last Night of the Year. Open 31 Dec and 1 Jan, or with ?newyear in the address.
import { shared } from '../core/shared.js';
import { THINGS } from '../data/readableObjects.js';

const on = () => {
  const d = new Date();
  return (d.getMonth() == 11 && d.getDate() == 31) || (d.getMonth() == 0 && d.getDate() == 1) || location.search.includes('newyear');
};
const art = (p) => Object.assign(new Image(), { src: 'assets/events/new_year/' + p + '.png' });
const A = {
  lantern: art('animations/lantern'), tree: art('animations/wishing_tree'), fire: art('animations/firework'),
  garland: art('decorations/garland'),
};
const ITEMS = [
  ['letter', 'Sealed Letter', 'library', 611, 500, '“If you are reading this on the last night of the year, someone still remembers us.”'],
  ['star_map', 'Constellation Map', 'library', 1070, 500, 'Five stars are joined by a fine line. Beside the last one: “Meet under the tree.”'],
  ['music_box', 'Antique Music Box', 'hall', 1080, 420, 'It plays eight slow notes. A tag says: “Wind me before tomorrow.”'],
];
for (const [k] of ITEMS) A[k] = art('story_items/' + k);
const TREE = [700, 650];
const st = () => shared.S.ny || (shared.S.ny = { got: {}, done: false });
const count = () => Object.keys(st().got).length;
const say = (t, text, btns = [['Continue', shared.resume]]) => shared.show(t, text, btns);
let party = 0;

ITEMS.forEach(([k, n, area, x, y, text]) => {
  shared['ny_' + k] = () => {
    st().got[k] = 1;
    shared.keep();
    say(n, text + '\n\nMemories found: ' + count() + ' of 3.' + (count() == 3 ? ' Go to the Wishing Tree in the courtyard.' : ''));
  };
  THINGS.push({ n, x, y, r: 70, area, action: 'ny_' + k, verb: 'Inspect: ', when: () => on() && !st().got[k] });
});
shared.ny_tree = () => {
  if (count() < 3)
    return say('A Memory Before Tomorrow', 'The Wishing Tree is waiting for three memories: two in the Library, one here in the courtyard.\n\nFound: ' + count() + ' of 3.');
  say('The Last Night of the Year', 'The letter, the map and the melody belong together. Are you ready to see the year out?', [
    ['Start the countdown', () => {
      shared.resume();
      party = performance.now();
    }],
    ['Not yet', shared.resume],
  ]);
};
THINGS.push({ n: 'Wishing Tree', x: TREE[0], y: TREE[1], r: 90, area: 'hall', action: 'ny_tree', verb: 'Visit: ', when: on });

// Draws frame i of a horizontal sheet of n frames, centred on x with its base at y.
function frame(g, img, n, i, x, y, s = 1) {
  if (!img.complete || !img.naturalWidth) return;
  const w = img.naturalWidth / n, h = img.naturalHeight;
  g.drawImage(img, w * i, 0, w, h, x - (w * s) / 2, y - h * s, w * s, h * s);
}
shared.nyDraw = (g, cx, cy, vw, vh) => {
  if (!on()) return;
  const t = performance.now(), area = shared.S.area || 'hall', f = Math.floor(t / 220);
  g.save();
  g.imageSmoothingEnabled = false;
  if (area == 'hall') {
    for (const x of [600, 696, 888, 984]) frame(g, A.garland, 1, 0, x, 350, 0.5);
    [[560, 560], [1120, 560], [620, 760], [1060, 760]].forEach(([x, y], i) => frame(g, A.lantern, 4, (f + i) % 4, x, y));
    frame(g, A.tree, 4, f % 4, TREE[0], TREE[1], 1.25);
  }
  for (const [k, , a, x, y] of ITEMS)
    if (a == area && !st().got[k]) frame(g, A[k], 1, 0, x, y - 6 + Math.round(Math.sin(t / 300) * 3), 0.75);
  if (party) {
    const e = (t - party) / 1000;
    g.textAlign = 'center';
    g.fillStyle = '#ffe08a';
    g.font = 'bold ' + Math.round(vh / 6) + 'px monospace';
    if (e < 10) g.fillText(10 - Math.floor(e), cx + vw / 2, cy + vh / 2);
    else if (e < 22) {
      for (let i = 0; i < 6; i++) {
        const k = e * 1.4 + i * 0.37, r = Math.floor(k);
        frame(g, A.fire, 6, Math.floor((k % 1) * 6), cx + vw * (((r * 37 + i * 61) % 90) + 5) / 100, cy + vh * (((r * 23 + i * 29) % 45) + 30) / 100, 1.5);
      }
      g.font = 'bold ' + Math.round(vh / 14) + 'px monospace';
      g.fillText('Happy New Year, Academia!', cx + vw / 2, cy + vh * 0.8);
    } else {
      party = 0;
      const first = !st().done;
      st().done = true;
      if (first) shared.S.xp += 50;
      shared.keep();
      say('A Memory Before Tomorrow', 'The last spark fades. What you remembered tonight goes with you into the new year.' + (first ? '\n\n+50 XP' : ''));
    }
  }
  g.restore();
};
