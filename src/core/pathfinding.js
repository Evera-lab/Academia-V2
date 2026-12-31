import { shared } from './shared.js';
import { staticWalkable } from '../world/collisionAndObjects.js';
import { areaSize } from '../world/townAndTravel.js';

// Click-to-move: A* over a 10px grid of the static walkable area, then line-of-sight smoothing.
const CS = 10;

export function route(tx, ty, from0 = shared.S, area = shared.S.area || 'hall') {
  const [W, H] = areaSize(area),
    GW = Math.ceil(W / CS),
    GH = Math.ceil(H / CS),
    wk = (x, y) => staticWalkable(x, y, area),
    ok = (i, j) => wk(i * CS + CS / 2, j * CS + CS / 2),
    cl = (v, m) => Math.min(m - 1, Math.max(0, (v / CS) | 0)),
    key = (i, j) => j * GW + i;
  const si = cl(from0.x, GW),
    sj = cl(from0.y, GH);
  let ti = cl(tx, GW),
    tj = cl(ty, GH);
  if (!ok(ti, tj)) {
    let b = 1e9;
    for (let j = 0; j < GH; j++)
      for (let i = 0; i < GW; i++)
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
        ni >= GW ||
        nj >= GH ||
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
  let cur = [from0.x, from0.y],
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
