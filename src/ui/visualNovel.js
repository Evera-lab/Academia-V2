import { shared } from '../core/shared.js';
import { STORY, ART } from '../data/christmasStory.js';

const make = (tag, cls, text, parent) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
};
export function playStory(done, leave) {
  shared.run = false;
  shared.keys = {};
  shared.path = [];
  shared.$('modal').hidden = true;
  shared.$('modal').classList.remove('talk');
  const cache = STORY.filter((s) => s.art).map((s) => Object.assign(new Image(), { src: ART + s.art }));
  const root = make('div', '', '', shared.$('game'));
  root.id = 'vn';
  // Tetap menutupi layar walaupun CSS gagal dimuat.
  Object.assign(root.style, { position: 'absolute', inset: '0', zIndex: '60', overflow: 'auto', backgroundColor: '#241449' });
  let at = -1, typing = 0, waiting = 0, auto = false, over = null, full = '', target = null, shownAt = 0;
  const stop = () => { clearInterval(typing); clearTimeout(waiting); typing = 0; };
  const close = (then) => { stop(); removeEventListener('keydown', key, true); root.remove(); then(); };
  const button = (label, parent, fn) => {
    const b = make('button', '', label, parent);
    b.onclick = (e) => { e.stopPropagation(); fn(b); };
    return b;
  };
  const later = () => {
    clearTimeout(waiting);
    if (auto && !over && !typing && at >= 0) waiting = setTimeout(next, STORY[at].art ? 8000 : 1600 + full.length * 25);
  };
  const finishTyping = () => { stop(); target.textContent = full; later(); };
  function next() {
    if (over) return;
    if (typing) return finishTyping();
    if (at >= 0 && STORY[at].art && Date.now() - shownAt < 1200) return; // jeda sinematik
    if (at == STORY.length - 1) return close(done);
    render(STORY[++at]);
  }
  function render(s) {
    stop();
    stage.innerHTML = '';
    root.classList.toggle('art', !!s.art);
    heading.textContent = s.title;
    if (s.art) {
      shownAt = Date.now();
      make('img', 'vn-art', '', stage).src = ART + s.art;
      return later();
    }
    const card = make('div', 'vn-card vn-' + s.type, '', stage);
    if (s.portrait) make('img', '', '', card).src = s.portrait;
    if (s.speaker) make('b', '', s.type == 'wish' ? s.speaker + '’s wish' : s.speaker, card);
    target = make('p', '', '', card);
    full = s.speaker ? '“' + s.text + '”' : s.text;
    let n = 0;
    typing = setInterval(() => {
      target.textContent = full.slice(0, ++n);
      if (n >= full.length) finishTyping();
    }, 24);
  }
  function popup(title, fill) {
    if (over) return;
    clearTimeout(waiting);
    over = make('div', 'vn-pop', '', root);
    over.onclick = (e) => e.stopPropagation();
    make('h3', '', title, over);
    fill(over);
  }
  const shut = () => { over?.remove(); over = null; later(); };
  const skip = () => popup('Skip the story and go to your rewards?', (p) => {
    button('Skip', p, () => close(done));
    button('Keep reading', p, shut);
  });

  const heading = make('h4', '', '', root);
  const bar = make('div', 'vn-bar', '', root);
  button('Auto', bar, (b) => { auto = !auto; b.classList.toggle('on', auto); later(); });
  button('Log', bar, () => popup('Log', (p) => {
    const list = make('div', 'vn-log', '', p);
    STORY.slice(0, at + 1).filter((s) => s.text).forEach((s) => make('p', '', (s.speaker ? s.speaker + ': ' : '') + s.text, list));
    button('Close', p, shut);
    list.scrollTop = list.scrollHeight;
  }));
  button('Skip', bar, skip);
  const stage = make('div', 'vn-stage', '', root);
  const nextButton = button('Next ▸', root, next);
  nextButton.className = 'vn-next';

  snow(make('canvas', 'vn-snow', '', root), root);

  // Layar judul
  root.classList.add('cover');
  const cover = make('div', 'vn-cover', '', root);
  make('p', '', 'The Academia', cover);
  make('h1', '', 'Christmas Memories', cover);
  make('h2', '', 'A Wish Beneath the Stars', cover);
  make('p', '', 'A Christmas Special Story', cover);
  const start = () => { cover.remove(); root.classList.remove('cover'); next(); };
  button('Begin', cover, start);
  button('Not now', cover, () => close(leave));
  root.onclick = () => at >= 0 && next();

  // Tombol game lama tidak boleh tembus selama cerita berjalan.
  function key(e) {
    e.stopImmediatePropagation();
    if (e.key == 'Tab') return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.key == 'Escape') return over ? shut() : at < 0 ? close(leave) : skip();
    if (e.key == 'Enter' || e.key == ' ') at < 0 ? start() : next();
  }
  addEventListener('keydown', key, true);
}

// Salju berlapis: yang jauh kecil, pelan dan samar; yang dekat besar dan buram.
function snow(c, root) {
  const g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flakes = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() ** 2, p: Math.random() * 7 }));
  let last = 0;
  (function fall(now = 0) {
    if (!root.isConnected) return;
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (c.width != Math.round(w * d)) c.width = Math.round(w * d);
    if (c.height != Math.round(h * d)) c.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    const wind = Math.sin(now / 4000) * 0.012;
    for (const f of flakes) {
      f.y += (dt * (28 + f.z * 75)) / (h || 1);
      f.x += dt * (wind * (0.4 + f.z) + Math.sin(now / 900 + f.p) * 0.008);
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      f.x = (f.x + 1) % 1;
      const r = 1 + f.z * 4.5, x = f.x * w, y = f.y * h, fade = g.createRadialGradient(x, y, 0, x, y, r);
      fade.addColorStop(0, `rgba(255,255,255,${0.95 - f.z * 0.3})`);
      fade.addColorStop(0.5, `rgba(240,236,255,${0.6 - f.z * 0.25})`);
      fade.addColorStop(1, 'rgba(230,225,255,0)');
      g.fillStyle = fade;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (!still) requestAnimationFrame(fall);
  })();
}
