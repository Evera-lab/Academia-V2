import { shared } from '../core/shared.js';
import { pics } from '../core/state.js';
import { panel } from './characterPanels.js';

// Icon menu bar and world map.
{
  const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const ICONS = {
    jpb: ['日本語', '<path d="M3 5h18M5 9h14M7 5v16M17 5v16"/>'],
    cb: [
      'People',
      '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-8 12-8 13 0M16 5a3.5 3.5 0 010 6.500M18 14c2.500 1 3.500 3 3.500 6"/>',
    ],
    lb: [
      'Learn',
      '<path d="M12 6C9 3 5 4 3 5v14c3-1.500 6-1 9 1 3-2 6-2.500 9-1V5c-2-1-6-2-9 1zM12 6v14"/>',
    ],
    bb: ['Bag', '<path d="M5 9h14l1 12H4zM8 9V7a4 4 0 018 0v2"/>'],
    jb: ['Journal', '<path d="M6 3h13v18H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 8h7M8 12h7"/>'],
    mb: ['Pause', '<path d="M8 5v14M16 5v14"/>'],
  };
  const bar = shared.$('bar'),
    burger = shared.$('burger'),
    open = (v) => {
      bar.hidden = !v;
      burger.setAttribute('aria-expanded', v);
    };
  burger.innerHTML = ic('<path d="M4 6h16M4 12h16M4 18h16"/>');
  burger.onclick = () => open(bar.hidden);
  for (const [id, [name, p]] of Object.entries(ICONS))
    shared.$(id).innerHTML = ic(p) + '<span>' + name + '</span>';
  bar.addEventListener('click', () => open(false));
  const PLACES = [
    ['hall', 'Academy', () => shared.goHall()],
    ['town', 'Town', () => shared.goTown()],
    ['lower', 'Lower Town', () => shared.goLower()],
    ['library', 'Library', () => shared.goLibrary()],
    ['house', 'Lower Town House', () => shared.goHouse()],
    ['cottage', 'Lower Town Cottage', () => shared.goCottage()],
    ['tunnel', 'Tunnel', () => shared.goTunnel()],
    ['forest', 'Ancient Forest', () => shared.goForest()],
    ['witch', 'Witch Hunt', () => shared.goWitch()],
    ['witchHouse', "Witch's House", () => shared.go_witchHouse()],
    ['bar', 'Lower Town Bar', () => shared.go_bar()],
    ['courtyard', 'Academy Hall', () => shared.go_courtyard()],
    ['rote', 'Rote Island', () => shared.go_rote()],
  ];
  const here = () => shared.S.area || 'hall';
  function thumb(c, a, dot) {
    const g = c.getContext('2d'),
      W = a == 'tunnel' ? 806 : a == 'witch' ? 2560 : a == 'lower' ? 2160 : shared.rooms[a] ? shared.rooms[a].w : a == 'dorm' ? 2341 : 1672,
      H = a == 'tunnel' ? 768 : a == 'witch' || a == 'lower' ? 1440 : shared.rooms[a] ? shared.rooms[a].h : a == 'dorm' ? 1317 : 941,
      k = Math.min(c.width / W, c.height / H),
      img = pics[a == 'hall' ? 'map' : a];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    if (!img) return;
    g.setTransform(k, 0, 0, k, (c.width - W * k) / 2, (c.height - H * k) / 2);
    if (a == 'tunnel') g.drawImage(img, -176, 0, 1152, 768);
    else if (a == 'library') g.drawImage(img, 130, 0, 1412, 941);
    else g.drawImage(img, 0, 0, W, H);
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
  setInterval(() => {
    if (!shared.$('hud').hidden) thumb(shared.$('mini'), here(), true);
  }, 200);
  shared.$('mapb').onclick = () => {
    if (!shared.run) return;
    open(false);
    panel(
      'World Map',
      (b) => {
        const w = shared.el('div', 'maps');
        for (const [a, name, go] of PLACES) {
          // Witch Hunt stays hidden until the fallen log is cleared.
          if (a == 'witch' && !shared.S.logGone) continue;
          if ((a == 'house' || a == 'cottage' || (shared.rooms[a] && !shared.rooms[a].outdoor)) && here() != a) continue;
          const btn = shared.el('button'),
            c = document.createElement('canvas');
          c.width = 264;
          c.height = 150;
          thumb(c, a, a == here());
          btn.append(c, shared.el('span', '', name + (a == here() ? ' · you are here' : '')));
          btn.onclick = () => {
            shared.resume();
            if (a != here()) go();
          };
          w.append(btn);
        }
        b.append(w);
      },
      [['Close', shared.resume]],
    );
  };
}
