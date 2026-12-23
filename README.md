# The Academia

Game harus dibuka lewat server web (bukan klik dua kali index.html).

    python -m http.server 8000      # lalu buka http://localhost:8000

Atau pakai ekstensi Live Server di VS Code.

- `src/main.js`: urutan import = urutan startup, jangan diacak.
- `src/core/shared.js`: variabel/fungsi yang dipakai bersama dan bisa diganti antar modul.
