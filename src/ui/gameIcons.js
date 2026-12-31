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
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  partly: 'M8 4a3.500 3.500 0 00-3 5M8 1.500v1M2.500 7h1M4 3l.8.8M9 20a3.500 3.500 0 010-7 5 5 0 019.500 1.300A3 3 0 0118 20z',
  rain: 'M7 15a4 4 0 010-8 5.500 5.500 0 0110.500 1.500A3.300 3.300 0 0117 15zM8 18l-1 3M12.500 18l-1 3M17 18l-1 3',
  snow: 'M12 2v20M3.500 7l17 10M3.500 17l17-10M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500',
  fog: 'M4 6h13M7 10h14M3 14h13M8 18h12',
  lens: 'M10 3a7 7 0 100 14 7 7 0 000-14M15 15l6 6',
  zoomin: 'M10 3a7 7 0 100 14 7 7 0 000-14M15 15l6 6M7 10h6M10 7v6',
  zoomout: 'M10 3a7 7 0 100 14 7 7 0 000-14M15 15l6 6M7 10h6',
  reset: 'M4 9a8 8 0 111 8M4 4v5h5',
  i_crest: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8',
  granite: 'M4 17l2-9 6-4 7 4 1 8-6 4zM9 10h.01M14 9h.01M12 14h.01M16 14h.01',
  quartz: 'M12 2l5 5v11l-5 4-5-4V7zM7 7l5 3 5-3M12 10v12',
  limestone: 'M3 18l2-11 8-3 7 5 1 9zM12 14a1 1 0 111-1 2.500 2.500 0 11-3-2 4 4 0 015 4',
  geode: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7l4 4-1 5h-6l-1-5z',
  ink: 'M9 3h6v4H9zM8 7h8l2 4v10H6V11zM9 15h6',
  flower: 'M12 6a2.500 2.500 0 110 5 2.500 2.500 0 110-5M9.500 8.500C4 6 5 14 11 11M14.500 8.500c5.500-2.500 4.500 5.500-1.500 2.500M12 11v11M12 18c2-3 4-3 6-3-1 3-3 4-6 3',
  swatch: 'M4 3h5v15a2.500 2.500 0 01-5 0zM9 8l4-4 4 4-8 9M9 16h11v5H6.500',
  biscuits: 'M12 3a9 9 0 109 9 4 4 0 01-4-4 4 4 0 01-5-5M8 10h.01M11 15h.01M15 14h.01',
  pebble: 'M12 4c6 0 9 5 9 9s-4 7-9 7-9-2-9-7 4-9 9-9zM8 10c1-2 3-3 5-2.500',
  b_math: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  b_english: 'M20 3C11 4 6 9 6 18c8 0 13-5 14-15zM3 21L15 9',
  b_japan: 'M3 5q9 3 18 0M5 10h14M7 6v15M17 6v15M12 6v4',
  b_science: 'M9 3h6M10 3v6l-6 10a1.500 1.500 0 001.500 2h13a1.500 1.500 0 001.500-2L14 9V3M7 15h10',
  b_geology: 'M13 7L4 19l2 2 9-12M9 4c5-2 10 1 11 7-3-3-5-3-7-2l-2-2c0-1-1-2-2-3z',
  b_design: 'M12 3a9 9 0 100 18c3 0 0-4 3-5s6 1 6-4c0-5-4-9-9-9zM7.500 11h.01M10 7h.01M15 7h.01',
  b_arch: 'M12 3a2 2 0 100 4 2 2 0 000-4M11 7L6 21M13 7l5 14M8 15q4 2.500 8 0',
};
export const icon = (name) =>
  `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${draw[name]}"/></svg>`;

// Same line icon as an image address (for <img>): gold on navy, readable on any background.
export const iconData = (name) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-4 -4 32 32"><rect x="-4" y="-4" width="32" height="32" rx="6" fill="#1b1f3b"/><path d="' +
      draw[name] +
      '" fill="none" stroke="#f2d38a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  );
