# Warning instant Login dan semantik link — 14 Desember 2026

Halaman Login sebelumnya mengekspor `instant = true`, sementara layout guest sengaja menahan child segment selama pemeriksaan sesi. Validator development Next.js tidak dapat merender segmen tersebut dan melaporkan `instant-unrendered-segment`. Export halaman kini `instant = false`, sesuai guard browser yang sudah dipilih. Perubahan ini hanya mengatur validasi segmen tersebut; tidak menambah waktu tunggu, menonaktifkan prerendering atau mengubah pemeriksaan sesi. Konfigurasi validasi global tetap.

Referensi: https://nextjs.org/docs/messages/instant-unrendered-segment dan dokumentasi `instant` yang dibundel dengan Next.js 16.4.6.

Base UI Button default mengharapkan elemen button native. `ManagerObligationCard` merender Next Link, sedangkan aksi WhatsApp/telepon di `ManagerHelp` merender anchor. Callsite tersebut kini menyatakan `nativeButton={false}`. `ManagerBackButton` memakai `nativeButton={!href}` agar cocok dengan dua mode: link ketika href tersedia, tombol native ketika memakai handler. Tombol aksi yang disabled tetap native. Komponen Button shared tidak diubah default-nya, sehingga semantik submit/aksi lain tetap sesuai.

Verifikasi: typecheck dan ESLint file terkait; lima pemeriksaan Chrome pada dev server dengan API fixture. Memeriksa Login, link buat/lihat kewajiban, tombol unavailable disabled, navigasi Enter menuju form dengan area yang benar, anchor WhatsApp/telepon, dan back link detail laporan. Tidak ada console error Base UI/instant yang teramati pada alur fixture. Ini bukan pengujian backend produksi. Hasil lokal: `output/login-link-warning/results.json`; harness: `tmp/login-link-warning-check.cjs`.
