// How areas connect. Each doorway is [area, x, y] on both sides and works both ways.
export const DOORS = [
  [['hall', 838, 885], ['town', 850, 360]],
  [['town', 276, 345], ['library', 836, 795]],
  [['town', 521, 150], ['tunnel', 420, 660]],
  [['tunnel', 400, 180], ['forest', 821, 899]],
  [['town', 848, 885], ['lower', 1076, 210]],
];

// The fewest doorways from one area to another, as legs: walk to `at`, then appear at x, y in `area`.
export function plan(from, to) {
  const queue = [[from, []]],
    seen = new Set([from]);
  for (const [area, legs] of queue) {
    if (area == to) return legs;
    for (const door of DOORS)
      for (const [a, b] of [door, [door[1], door[0]]])
        if (a[0] == area && !seen.has(b[0])) {
          seen.add(b[0]);
          queue.push([b[0], [...legs, { at: [a[1], a[2]], area: b[0], x: b[1], y: b[2] }]]);
        }
  }
  return [];
}
