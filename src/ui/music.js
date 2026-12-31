import { shared } from '../core/shared.js';
import { eventOn } from '../world/christmas.js';

// Musik khusus event Natal: hanya di Lower Town saat event, dan selama cerita Christmas Memories.
const DEFAULT = 'assets/audio/music/settings.mp3';
const song = new Audio(DEFAULT);
song.loop = true;
song.preload = 'none';
let volume = 0.5;
try { volume = +(localStorage.getItem('academia_volume') ?? 0.5); } catch (e) {}
song.volume = volume;

const wrap = document.createElement('div');
wrap.id = 'music';
wrap.hidden = true;
wrap.innerHTML = `<div class="music-pop" hidden><strong></strong><small></small>
<button class="music-play">▶ Play</button><label>Volume <input type="range" min="0" max="1" step="0.05"></label>
<label class="music-upload">Upload song<input type="file" accept="audio/*"></label>
<button class="music-reset" hidden>Use default song</button></div>
<button class="music-bubble" aria-label="Music" aria-expanded="false">♪</button>`;
shared.$('game').append(wrap);
const [pop, bubble] = wrap.children;
const $ = (q) => pop.querySelector(q);
const play = $('.music-play'), slider = $('[type=range]'), file = $('[type=file]'), reset = $('.music-reset');

// Lagu upload disimpan di browser ini saja (IndexedDB).
function store(mode, fn) {
  return new Promise((ok, fail) => {
    const open = indexedDB.open('academia_music', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('song');
    open.onerror = () => fail(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('song', mode), req = fn(tx.objectStore('song'));
      tx.oncomplete = () => { open.result.close(); ok(req.result); };
      tx.onabort = () => { open.result.close(); fail(tx.error); };
    };
  });
}
let url = '';
function use(custom) {
  song.pause();
  if (url) URL.revokeObjectURL(url);
  url = custom ? URL.createObjectURL(custom.blob) : '';
  song.src = url || DEFAULT;
  $('strong').textContent = custom ? custom.name : 'Christmas Spirit';
  $('small').textContent = custom ? 'Your uploaded song' : 'Music by Silverman Sound';
  reset.hidden = !custom;
}
use();
store('readonly', (s) => s.get('custom')).then((c) => c && use(c)).catch(() => {});

const start = () => song.play().catch(() => { $('small').textContent = 'This file cannot be played.'; });
file.onchange = async () => {
  const f = file.files[0];
  file.value = '';
  if (!f) return;
  if (f.size > 20 * 1024 * 1024) return ($('small').textContent = 'File is too big. Maximum is 20 MB.');
  const custom = { name: f.name.replace(/\.[^.]+$/, ''), blob: f };
  use(custom);
  start();
  try { await store('readwrite', (s) => s.put(custom, 'custom')); }
  catch (e) { $('small').textContent = 'Playing, but it could not be saved.'; }
};
reset.onclick = () => {
  use();
  start();
  store('readwrite', (s) => s.delete('custom')).catch(() => {});
};

const open = (show) => {
  pop.hidden = !show;
  bubble.setAttribute('aria-expanded', show);
};
bubble.onclick = () => open(pop.hidden);
play.onclick = () => (song.paused ? start() : song.pause());
song.onplay = song.onpause = () => {
  play.textContent = song.paused ? '▶ Play' : '❚❚ Pause';
  bubble.classList.toggle('on', !song.paused);
};
slider.value = volume;
// Also used by the Settings window: call with no value to read the volume.
shared.volume = (v) => {
  if (v === undefined) return song.volume;
  song.volume = slider.value = v;
  try { localStorage.setItem('academia_volume', v); } catch (e) {}
};
slider.oninput = () => shared.volume(+slider.value);

// Muncul saat event dimulai (pop up terbuka sekali), hilang dan berhenti saat main biasa.
let greeted = false, resume = false;
setInterval(() => {
  const show = !!document.getElementById('vn') ||
    (shared.started && shared.$('title').hidden && eventOn() && shared.S?.area == 'lower');
  if (show != wrap.hidden) return;
  wrap.hidden = !show;
  if (!show) {
    resume = !song.paused;
    song.pause();
    open(false);
  } else if (resume) start();
  if (show && !greeted) {
    greeted = true;
    open(true);
  }
}, 300);
