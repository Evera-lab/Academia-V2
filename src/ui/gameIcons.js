// One line-icon set (single stroke weight) for the menu, title screen, journal and map.
const draw = {
  japanese: 'M3 5q9 3 18 0M5 10h14M7 6v15M17 6v15M12 6v4',
  people: 'M9 11.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2.5 20c.5-7 12.500-7 13 0M16 5a3.500 3.500 0 010 6.5M18 14.5c2 .8 3.3 2.700 3.500 5.500',
  learn: 'M12 6C9 3.500 5 4 3 5v14c3-1.500 6-1 9 1 3-2 6-2.500 9-1V5c-2-1-6-1.5-9 1zM12 6v14',
  bag: 'M5 9h14l1 12H4zM9 9V7a3 3 0 016 0v2M9 13h6',
  journal: 'M6 3h13v18H6a2 2 0 01-2-2V5a2 2 0 012-2zM4 19a2 2 0 012-2h13M9 3v8l2.5-2 2.5 2V3',
  pause: 'M8 5v14M16 5v14',
  settings: 'M12 9a3 3 0 100 6 3 3 0 000-6M12 5a7 7 0 100 14 7 7 0 000-14M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  guide: 'M12 3a9 9 0 100 18 9 9 0 000-18M9.5 9.5c0-3.500 5.500-3.300 5 0-.3 1.700-2.500 1.700-2.500 4M12 17v.5',
  memories: 'M3 5h18v14H3zM3 17l6-7 5 6 3-3 4 4',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  switch: 'M4 8h14l-3-3M20 16H6l3 3',
  crest: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 9h7M8.500 12h7M8.500 15h7',
  quest: 'M6 21V4h12l-3 4 3 4H6',
};
export const icon = (name) =>
  `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${draw[name]}"/></svg>`;
