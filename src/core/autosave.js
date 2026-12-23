// Autosave: simpan diam-diam secara berkala dan saat aplikasi ditutup/diminimalkan.
import { shared } from './shared.js';
import { load } from './saveAndStart.js';

function autosave() {
  if (!shared.started) return; // di layar judul jangan menimpa save lama
  try {
    localStorage.setItem('academia', JSON.stringify(shared.S));
  } catch (e) {}
}
setInterval(autosave, 10000);
addEventListener('pagehide', autosave);
document.addEventListener('visibilitychange', () => document.hidden && autosave());

// New Game akan menimpa save lama, jadi tanyakan dulu.
const newGame = shared.$('t-new').onclick;
shared.$('t-new').onclick = () => {
  if (!load()) return newGame();
  shared.show('New Game', 'Progres lama akan diganti. Mulai dari awal?', [
    ['Ya, mulai baru', () => {
      newGame();
    }],
    ['Batal', () => (shared.$('modal').hidden = true)],
  ]);
};
