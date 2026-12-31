import { shared } from '../core/shared.js';
import { panel } from './characterPanels.js';
import { playStory } from './visualNovel.js';
import { ART } from '../data/christmasStory.js';

// CSS dimuat dari file sendiri, supaya style.css lama di cache tidak membuat layar cerita hilang.
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'styles/christmas.css' }));

// Disimpan terpisah dari save utama, jadi tidak hilang saat New Game.
const KEY = 'academia_memories';
let done = false;
try { done = !!JSON.parse(localStorage.getItem(KEY))?.xmas2026; } catch (e) {}
const PICTURES = [['Christmas Group Illustration', 'fanart1'], ['Christmas Emotional Illustration', 'fanart2'], ['Chibi Christmas Illustration', 'chibi']];

function finish() {
  const first = !done;
  done = true;
  try { localStorage.setItem(KEY, JSON.stringify({ xmas2026: true })); } catch (e) {}
  panel('Christmas Memories', (b) => {
    b.append(shared.el('p', 'sub', 'A Wish Beneath the Stars' + (first ? ': rewards unlocked!' : ': already in your collection.')));
    [...PICTURES.map((p) => p[0]), 'Special Memory: A Wish Beneath the Stars', 'Title: Starlit Wisher'].forEach((t) => b.append(shared.el('p', '', '★ ' + t)));
  }, [['View memories', () => memories()], ['Return to game', shared.resume]]);
}
export const story = (leave = shared.resume) => playStory(finish, leave);
export const hasMemory = () => done;

// Gambar ukuran penuh, dengan tombol unduh.
function view(name, file) {
  const box = shared.el('div', 'memory-view'), img = new Image(), bar = shared.el('div'),
    save = shared.el('a', '', 'Download'), shut = shared.el('button', '', 'Close');
  img.src = save.href = ART + file + '.webp';
  img.alt = name;
  save.download = 'academia-' + name.toLowerCase().replaceAll(' ', '-') + '.webp';
  const close = () => { removeEventListener('keydown', key, true); box.remove(); };
  const key = (e) => {
    e.stopImmediatePropagation();
    if (e.key == 'Escape') close();
  };
  shut.onclick = close;
  addEventListener('keydown', key, true);
  bar.append(save, shut);
  box.append(img, bar);
  shared.$('game').append(box);
}
export function memories(back = shared.resume) {
  panel('Memories', (b) => {
    if (shared.S.ch1?.s >= 7)
      b.append(shared.el('strong', '', 'One More Book'), shared.el('p', 'sub', 'A borrowing card dated today, and a hum beside the old globe.'));
    if (!done) return shared.S.ch1?.s >= 7 || b.append(shared.el('p', 'sub', 'Nothing here yet. Visit the Christmas tree in Lower Town. After the event, replay it from Pause → Archive Event.'));
    b.append(
      shared.el('strong', '', 'A Wish Beneath the Stars'),
      shared.el('p', 'sub', 'Eight people, eight wishes, one Christmas night. Your title: Starlit Wisher.'),
    );
    b.classList.add('gallery');
    const grid = shared.el('div', 'memory-grid');
    for (const [name, file] of PICTURES) {
      const card = shared.el('button', 'memory'), img = new Image();
      img.src = ART + file + '.webp';
      img.alt = name;
      card.append(img, shared.el('span', '', name));
      card.onclick = () => view(name, file);
      grid.append(card);
    }
    b.append(grid);
  }, [...(done ? [['Replay story', () => story(() => memories(back))]] : []), ['Back', back]]);
}
shared.memories = () => memories(shared.pause);
