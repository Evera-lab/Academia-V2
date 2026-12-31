// Hand-drawn gold-and-navy icons shared by the menu, title screen, journal and map.
const O = '#14162e',
  G = '#f2c15a',
  L = '#ffe6a3',
  P = '#f7ecd0',
  R = '#d9534f',
  B = '#6d8fe8',
  N = '#6b3f24';
const draw = {
  japanese: `<path d="M5 12q19 6 38 0l-2 7q-17 4-34 0z" fill="${R}"/><path d="M11 24h26v5H11z" fill="${R}"/><path d="M13 18h5v25h-5zM30 18h5v25h-5z" fill="${R}"/><path d="M22 18h4v8h-4z" fill="${G}"/>`,
  people: `<circle cx="33" cy="17" r="7" fill="${B}"/><path d="M24 39c0-19 20-19 20 0z" fill="${B}"/><circle cx="18" cy="19" r="9" fill="${P}"/><path d="M4 43c0-22 28-22 28 0z" fill="${G}"/>`,
  learn: `<path d="M24 14C17 8 9 9 4 11v28c7-3 14-2 20 3 6-5 13-6 20-3V11c-5-2-13-3-20 3z" fill="${P}"/><path d="M24 14v28" fill="none"/><path d="M9 19h9M9 25h9M30 19h9M30 25h9" fill="none" stroke="${N}" stroke-width="2"/>`,
  bag: `<path d="M16 17v-4c0-10 16-10 16 0v4" fill="none" stroke="${G}" stroke-width="4"/><path d="M8 18h32l3 24H5z" fill="#a8663a"/><path d="M8 18h32l-2 11H10z" fill="${N}"/><path d="M20 25h8v9h-8z" fill="${G}"/>`,
  journal: `<path d="M10 5h29v38H10q-4 0-4-4V9q0-4 4-4z" fill="#4a52a0"/><path d="M13 5v38" fill="none"/><path d="M26 13l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="${G}"/><path d="M32 40v7l3-3 3 3v-7" fill="${R}"/>`,
  pause: `<circle cx="24" cy="24" r="19" fill="${B}"/><path d="M16 15h6v18h-6zM27 15h6v18h-6z" fill="${P}"/>`,
  settings: `<path d="M20 4h8l1 6 4 2 5-4 6 6-4 5 2 4 5 1v8l-6 1-2 4 4 5-6 5-5-4-4 2-1 6h-8l-1-6-4-2-5 4-6-6 4-5-2-4-5-1v-8l6-1 2-4-4-5 6-5 5 4 4-2z" fill="${G}" transform="translate(2.400 2.400) scale(.9)"/><circle cx="24" cy="24" r="7" fill="${O}"/>`,
  map: `<path d="M4 11l13-5 14 5 13-5v31l-13 5-14-5-13 5z" fill="${P}"/><path d="M17 6v31M31 11v31" fill="none" stroke="${N}" stroke-width="2"/><path d="M9 31q8-12 14-4t12-7" fill="none" stroke="${N}" stroke-width="2" stroke-dasharray="3 3"/><path d="M35 9c-9 0-8 9 0 19 8-10 9-19 0-19z" fill="${R}"/><circle cx="35" cy="17" r="3" fill="${P}"/>`,
  guide: `<circle cx="24" cy="24" r="19" fill="${P}"/><path d="M18 19c0-9 13-8 12-1 0 5-6 4-6 11" fill="none" stroke="${N}" stroke-width="5"/><circle cx="24" cy="36" r="3" fill="${N}" stroke="none"/>`,
  memories: `<path d="M6 9h36v30H6z" fill="${P}"/><path d="M10 13h28v22H10z" fill="${B}"/><path d="M10 35l10-13 7 8 4-4 7 9z" fill="#4e9a63"/><circle cx="31" cy="19" r="3" fill="${L}"/>`,
  full: `<path d="M6 18V6h12M30 6h12v12M42 30v12H30M18 42H6V30" fill="none" stroke="${L}" stroke-width="5"/>`,
  switch: `<path d="M8 17h27l-7-8M40 31H13l7 8" fill="none" stroke="${G}" stroke-width="5"/>`,
  crest: `<path d="M24 3l17 6v15c0 11-8 18-17 21C15 42 7 35 7 24V9z" fill="#2c3268" stroke="${G}" stroke-width="3"/><path d="M24 21c-3-3-8-3-11-2v13c4-1 8 0 11 2 3-2 7-3 11-2V19c-3-1-8-1-11 2z" fill="${P}"/><path d="M24 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${L}" stroke="none"/>`,
};
export const icon = (name) =>
  `<svg class="gi" viewBox="0 0 48 48" aria-hidden="true" stroke="${O}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${draw[name]}</svg>`;
