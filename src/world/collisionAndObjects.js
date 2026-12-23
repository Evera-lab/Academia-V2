import { shared } from '../core/shared.js';
import { WALK, SOLID } from './mapLayout.js';
import { folk } from './townAndTravel.js';
import { NOTES } from '../data/story.js';

export const inside = (r, x, y, m = 0) => {
  if (r.polygon) {
    let hit = false;
    for (let i = 0, j = r.polygon.length - 1; i < r.polygon.length; j = i++) {
      const [xi, yi] = r.polygon[i],
        [xj, yj] = r.polygon[j];
      if (yi > y != yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  return x >= r[0] - m && x < r[0] + r[2] + m && y >= r[1] - m && y < r[1] + r[3] + m;
};
const TOWNPATHS = [
  [
    [139, 542],
    [155, 557],
    [184, 557],
    [208, 570],
    [210, 577],
    [221, 584],
    [251, 585],
    [255, 604],
    [262, 611],
    [270, 610],
    [290, 591],
    [321, 595],
    [333, 588],
    [348, 588],
    [360, 600],
    [375, 601],
    [381, 596],
    [394, 569],
    [411, 568],
    [421, 556],
    [455, 530],
    [455, 505],
    [415, 525],
    [383, 554],
    [328, 555],
    [316, 546],
    [287, 549],
    [268, 531],
    [196, 541],
    [195, 528],
    [180, 530],
    [178, 525],
    [160, 537],
  ],
  [
    [1190, 137],
    [1176, 177],
    [1179, 197],
    [1190, 195],
    [1195, 214],
    [1188, 276],
    [1151, 300],
    [1095, 308],
    [1045, 343],
    [1053, 411],
    [1043, 426],
    [1047, 429],
    [1057, 420],
    [1066, 429],
    [1098, 414],
    [1105, 417],
    [1154, 391],
    [1239, 411],
    [1260, 425],
    [1266, 423],
    [1266, 410],
    [1277, 409],
    [1280, 433],
    [1309, 480],
    [1323, 427],
    [1287, 386],
    [1277, 362],
    [1275, 312],
    [1269, 291],
    [1261, 287],
    [1255, 233],
    [1260, 156],
    [1237, 147],
    [1225, 132],
  ],
];
export const townPath = (x, y) =>
  shared.S.area == 'town' &&
  TOWNPATHS.some((q) =>
    q.reduce((c, [ax, ay], i, p) => {
      const [bx, by] = p[(i + 1) % p.length];
      return ay > y != by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !c : c;
    }, false),
  );
export function walkable(x, y) {
  return (
    (townPath(x, y) ||
      ((shared.S.area == 'lower'
        ? shared.lm(x, y)
        : shared.S.area == 'forest'
          ? shared.fm(x, y)
          : WALK.some((r) => inside(r, x, y))) &&
        !SOLID.some((r) => inside(r, x, y, 8)))) &&
    !Object.values(folk()).some((p) => {
      const d = Math.hypot(p.x - x, p.y - y);
      return d < 28 && d < Math.hypot(p.x - shared.S.x, p.y - shared.S.y);
    })
  );
}
export const thing = () =>
  shared
    .LT()
    .filter((t) => Math.hypot(t.x - shared.S.x, t.y - shared.S.y) < (t.r || 75))
    .sort(
      (a, b) =>
        Math.hypot(a.x - shared.S.x, a.y - shared.S.y) -
        Math.hypot(b.x - shared.S.x, b.y - shared.S.y),
    )[0];
export function read(t, i = 0) {
  shared.S.read = shared.S.read || {};
  if (!shared.S.read[t.n]) {
    shared.S.read[t.n] = 1;
    shared.S.xp += 5;
  }
  const b = i + 1 < t.pages.length ? [['Next page', () => read(t, i + 1)]] : [];
  shared.show(
    t.n,
    t.pages[i] +
      (shared.S.hero == 'aressaga' && !i && NOTES[t.n]
        ? '\n\nAressaga, as an architect: “' + NOTES[t.n] + '”'
        : ''),
    [...b, ['Close', shared.resume]],
  );
}
export const near = () =>
  Object.keys(folk()).find(
    (id) => Math.hypot(shared.people[id].x - shared.S.x, shared.people[id].y - shared.S.y) < 70,
  );
