import { shared } from './shared.js';
import { townPath, inside } from '../world/collisionAndObjects.js';
import { WALK, SOLID } from '../world/mapLayout.js';

// Click-to-move: A* over a 10px grid of the static walkable area, then line-of-sight smoothing.
const CS = 10;
shared.GW = Math.ceil(shared.MW / CS);
shared.GH = Math.ceil(shared.MH / CS);
const wk = (x, y) =>
  townPath(x, y) ||
  ((shared.rooms[shared.S.area]
    ? shared.im(x, y)
    : shared.S.area == 'witch'
    ? shared.wm(x, y)
    : shared.S.area == 'dorm'
    ? shared.dm(x, y)
    : shared.S.area == 'cottage'
    ? shared.cm(x, y)
    : shared.S.area == 'house'
    ? shared.hm(x, y)
    : shared.S.area == 'lower'
    ? shared.lm(x, y)
    : shared.S.area == 'forest'
      ? shared.fm(x, y)
      : WALK.some((r) => inside(r, x, y))) &&
    !SOLID.some((r) => inside(r, x, y, 8)));
export function route(tx, ty) {
  const ok = (i, j) => wk(i * CS + CS / 2, j * CS + CS / 2),
    cl = (v, m) => Math.min(m - 1, Math.max(0, (v / CS) | 0)),
    key = (i, j) => j * shared.GW + i;
  const si = cl(shared.S.x, shared.GW),
    sj = cl(shared.S.y, shared.GH);
  let ti = cl(tx, shared.GW),
    tj = cl(ty, shared.GH);
  if (!ok(ti, tj)) {
    let b = 1e9;
    for (let j = 0; j < shared.GH; j++)
      for (let i = 0; i < shared.GW; i++)
        if (ok(i, j)) {
          const d = Math.hypot(i * CS + 5 - tx, j * CS + 5 - ty);
          if (d < b) {
            b = d;
            ti = i;
            tj = j;
          }
        }
  }
  const gs = { [key(si, sj)]: 0 },
    from = {},
    open = [[si, sj]],
    done = new Set();
  while (open.length) {
    let bi = 0,
      bf = 1e9;
    open.forEach((n, k) => {
      const f = gs[key(n[0], n[1])] + Math.hypot(n[0] - ti, n[1] - tj);
      if (f < bf) {
        bf = f;
        bi = k;
      }
    });
    const [i, j] = open.splice(bi, 1)[0];
    if (i == ti && j == tj) break;
    done.add(key(i, j));
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const ni = i + a,
        nj = j + b,
        nk = key(ni, nj);
      if (
        ni < 0 ||
        nj < 0 ||
        ni >= shared.GW ||
        nj >= shared.GH ||
        done.has(nk) ||
        !ok(ni, nj) ||
        (a && b && !(ok(i + a, j) && ok(i, j + b)))
      )
        continue;
      const c = gs[key(i, j)] + (a && b ? 1.41 : 1);
      if (gs[nk] == null || c < gs[nk]) {
        gs[nk] = c;
        from[nk] = [i, j];
        if (!open.some((n) => n[0] == ni && n[1] == nj)) open.push([ni, nj]);
      }
    }
  }
  if (gs[key(ti, tj)] == null) return [];
  const p = [];
  let c = [ti, tj];
  while (c && !(c[0] == si && c[1] == sj)) {
    p.unshift([c[0] * CS + CS / 2, c[1] * CS + CS / 2]);
    c = from[key(c[0], c[1])];
  }
  if (wk(tx, ty) && p.length) p[p.length - 1] = [tx, ty];
  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5);
    for (let k = 1; k <= n; k++)
      if (!wk(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)) return false;
    return true;
  };
  const out = [];
  let cur = [shared.S.x, shared.S.y],
    k = 0;
  while (k < p.length) {
    let m = k;
    for (let q = p.length - 1; q > k; q--)
      if (clear(cur, p[q])) {
        m = q;
        break;
      }
    out.push(p[m]);
    cur = p[m];
    k = m + 1;
  }
  return out;
}
