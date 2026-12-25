import { shared } from '../core/shared.js';

// Gelembung musik kiri bawah. Browser hanya mengizinkan suara setelah diklik.
const song = new Audio('assets/audio/settings.mp3');
song.loop = true;
song.preload = 'none';
let volume = 0.5;
try { volume = +(localStorage.getItem('academia_volume') ?? 0.5); } catch (e) {}
song.volume = volume;

const wrap = document.createElement('div');
wrap.id = 'music';
wrap.innerHTML = `<div class="music-pop" hidden><strong>Christmas Spirit</strong><small>Music by Silverman Sound</small>
<button class="music-play">▶ Play</button><label>Volume <input type="range" min="0" max="1" step="0.05"></label></div>
<button class="music-bubble" aria-label="Music" aria-expanded="false">♪</button>`;
shared.$('game').append(wrap);
const [pop, bubble] = wrap.children,
  play = pop.querySelector('.music-play'),
  slider = pop.querySelector('input');
slider.value = volume;
bubble.onclick = () => {
  pop.hidden = !pop.hidden;
  bubble.setAttribute('aria-expanded', !pop.hidden);
};
play.onclick = () => (song.paused ? song.play() : song.pause());
song.onplay = song.onpause = () => {
  play.textContent = song.paused ? '▶ Play' : '❚❚ Pause';
  bubble.classList.toggle('on', !song.paused);
};
slider.oninput = () => {
  song.volume = +slider.value;
  try { localStorage.setItem('academia_volume', slider.value); } catch (e) {}
};
