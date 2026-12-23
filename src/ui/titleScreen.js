// Layar judul bergambar: Touch to Start + Account, Terms, Notice, Repair, Language, QR Login.
import { shared } from '../core/shared.js';
import { load } from '../core/saveAndStart.js';

const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const id = () => get('academia-lang') !== 'en';
const tr = (a, b) => (id() ? a : b);
const close = () => (shared.$('modal').hidden = true);
const panel = (title, text, buttons = []) =>
  shared.show(title, text, [...buttons, [tr('Tutup', 'Close'), close]]);

function account() {
  const d = load();
  const name = get('academia-name') || tr('Murid Baru', 'New Student');
  const info = d
    ? `${tr('Hari', 'Day')} ${d.day} · Coins ${d.coins} · XP ${d.xp}`
    : tr('Belum ada progres.', 'No progress yet.');
  panel('Account', `${name}\n${info}\n\n${tr('Data tersimpan di perangkat ini.', 'Data is stored on this device.')}`, [
    [tr('Ganti nama', 'Change name'), () => {
      const n = prompt(tr('Nama pemain:', 'Player name:'), name);
      if (n && n.trim()) put('academia-name', n.trim().slice(0, 24));
      account();
    }],
    [tr('Cadangkan progres', 'Back up progress'), backup],
    [tr('Pulihkan progres', 'Restore progress'), restore],
  ]);
}
function backup() {
  const data = get('academia');
  if (!data) return panel('Account', tr('Belum ada progres untuk dicadangkan.', 'Nothing to back up yet.'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download = 'academia-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function restore() {
  const f = document.createElement('input');
  f.type = 'file';
  f.accept = '.json,application/json';
  f.onchange = async () => {
    try {
      const text = await f.files[0].text();
      if (!JSON.parse(text).friend || !put('academia', text)) throw 0;
      shared.menu();
      panel('Account', tr('Progres dipulihkan. Tekan Continue.', 'Progress restored. Press Continue.'));
    } catch (e) {
      panel('Account', tr('File tidak bisa dibaca.', 'That file could not be read.'));
    }
  };
  f.click();
}
const terms = () =>
  panel('Terms', tr(
    '1. Game ini dibuat untuk belajar dan hiburan.\n2. Progres disimpan di perangkatmu; tidak ada akun online.\n3. Menghapus data browser dapat menghapus progres, jadi cadangkan lewat menu Account.\n4. Gambar dan isi game tidak untuk disebarkan ulang tanpa izin pembuatnya.',
    '1. This game is for learning and fun.\n2. Progress is stored on your device; there is no online account.\n3. Clearing browser data can erase progress, so back it up in Account.\n4. Do not redistribute the game’s art or content without the creator’s permission.',
  ));
const notice = () =>
  panel('Notice', tr(
    'Yang baru:\n• Autosave\n• Game bisa diinstal di HP dan PC\n• Layar judul baru',
    'What’s new:\n• Autosave\n• Install on phone and PC\n• New title screen',
  ));
const repair = () =>
  panel('Repair', tr(
    'Unduh ulang file game kalau tampilan rusak atau masih versi lama. Perlu internet. Progres tidak dihapus.',
    'Re-download game files if something looks broken or outdated. Needs internet. Progress is kept.',
  ), [[tr('Perbaiki', 'Repair'), async () => {
    if (!navigator.onLine) return panel('Repair', tr('Sambungkan internet dulu.', 'Connect to the internet first.'));
    try {
      for (const k of await caches.keys()) if (k.startsWith('academia')) await caches.delete(k);
      for (const r of await navigator.serviceWorker.getRegistrations())
        if (location.href.startsWith(r.scope)) await r.unregister();
    } catch (e) {}
    location.reload();
  }]]);
function language() {
  const set = (l) => () => { put('academia-lang', l); labels(); language(); };
  panel('Language', tr('Bahasa menu judul. Isi game belum diterjemahkan.', 'Title menu language. Game content is not translated yet.'), [
    ['Bahasa Indonesia', set('id')],
    ['English', set('en')],
  ]);
}
function qr() {
  panel('QR Login', tr(
    'Pindai untuk membuka game di HP lain. Untuk memindahkan progres: Account → Cadangkan, lalu Pulihkan di HP itu.',
    'Scan to open the game on another phone. To move progress: Account → Back up, then Restore on that phone.',
  ));
  const i = new Image();
  i.src = 'assets/images/qr-game.png';
  i.className = 'qr';
  i.alt = 'QR code';
  shared.$('box').querySelector('p').before(i);
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
const title = shared.$('title');
const nav = title.querySelector('nav');
const back = el('div', 'back'), wrap = el('div', 'wrap'), stage = el('div', 'stage'), tools = el('div', 'tools');
const art = new Image();
art.src = 'assets/images/menu-title.webp';
art.alt = 'The Academia';
const open = () => {
  title.classList.add('open');
  nav.hidden = false;
  (load() ? shared.$('t-cont') : shared.$('t-new')).focus();
};
const hot = el('button', 'hot start');
hot.setAttribute('aria-label', 'Touch to Start');
const tap = el('button', 'tap', 'Touch to Start');
hot.onclick = tap.onclick = art.onclick = open;
stage.append(art, hot);
// posisi (%) mengikuti ikon yang ada di gambar
[['Account', account, 4.5], ['Terms', terms, 16.8], ['Notice', notice, 29],
 ['Repair', repair, 41.2], ['Language', language, 53.4], ['QR Login', qr, 65.4]].forEach(([name, fn, top]) => {
  const h = el('button', 'hot side');
  h.style.top = top + '%';
  h.setAttribute('aria-label', name);
  h.onclick = fn;
  const t = el('button', '', name);
  t.onclick = fn;
  stage.append(h);
  tools.append(t);
});
stage.append(tap, nav, tools);
wrap.append(stage);
title.append(back, wrap);

function labels() {
  shared.$('t-how').textContent = tr('Cara Main', 'How to Play');
  shared.$('t-new').textContent = tr('Game Baru', 'New Game');
  shared.$('t-cont').textContent = tr('Lanjutkan', 'Continue');
}
const menu = shared.menu;
shared.menu = () => {
  menu();
  title.classList.remove('open');
  nav.hidden = true;
  labels();
};

// Landscape: gambar memenuhi layar. Potongan atas dibuat kecil agar ikon Account tidak terpotong,
// dan di layar yang lebih sempit dari 16:9 yang dipotong sisi kiri, bukan ikon di kanan.
function fit() {
  if (matchMedia('(orientation: portrait)').matches) return (stage.style.cssText = '');
  const vw = wrap.clientWidth, vh = wrap.clientHeight;
  const w = Math.max(vw, (vh * 16) / 9), h = (w * 9) / 16;
  stage.style.cssText = `position:absolute;width:${w}px;height:${h}px;left:${vw - w}px;top:${(vh - h) * 0.2}px`;
}
new ResizeObserver(fit).observe(wrap);
addEventListener('resize', fit);
