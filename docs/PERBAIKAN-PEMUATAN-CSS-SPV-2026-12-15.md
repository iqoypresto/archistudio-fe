# Pemuatan CSS halaman SPV — 15 Desember 2026

## Temuan dari uji manual

Screenshot pengguna memperlihatkan markup Laporan Harian dan Riwayat yang baru, tetapi badge, layout kartu, tombol penuh dan ikon profil tidak mendapat gaya khusus. Gejalanya konsisten dengan rules dari `report-lists.css` dan `account.css` yang tidak terpasang pada halaman tersebut.

Pada server development pengguna yang sudah berjalan, sesi browser baru sebelum perubahan justru memuat kedua rules dan menampilkan computed style yang benar. Kondisi manual yang rusak tidak direproduksi pada cold load tersebut; penyebab pasti kegagalan pembaruan pada sesi lama tidak disimpulkan hanya dari screenshot. Pemeriksaan produksi sebelumnya juga belum menguji hot reload pada sesi development yang tetap terbuka.

## Perbaikan

Kedua stylesheet sekarang diimpor langsung melalui `src/app/(fields)/fields/supervisor/layout.tsx`, mengikuti pola workspace SM. Dua `@import` untuk file tersebut di `src/app/globals.css` dihapus agar tidak ada pemuatan ganda. Token/fondasi yang dibutuhkan preview autentikasi tetap pada jalur global existing.

Dependency stylesheet halaman menjadi eksplisit pada layout SPV dan menghasilkan chunk CSS route tersendiri di development. Desain, navbar, query, otorisasi dan backend tidak diubah.

## Pemeriksaan

Harness `tests/browser/spv-development-css-check.mjs` memakai Chrome dan server development localhost yang sudah berjalan. Semua request API diintersep fixture; tidak membaca akun atau laporan aplikasi nyata.

- Laporan Harian: rules stylesheet tersedia, badge berwarna amber dan memakai layout flex; tombol profil berukuran 48 px dengan latar SPV.
- Riwayat: strip tanggal memakai layout flex dan latar hangat; ikon profil tetap bertema SPV.
- Hot reload kedua stylesheet diperiksa pada browser yang sama dengan custom property sementara yang tidak mengubah desain. File asli dipulihkan setelah pengujian dan perubahan balik juga terdeteksi.
- Refresh setelah hot reload tetap mempertahankan layout dan CSS.
- Build produksi dan lint layout diperiksa. Tidak menghentikan server development pengguna, menjalankan backend, atau mengubah data aplikasi.

Artefak: workspace `output/spv-development-css/{before,after,verified}.json` dan screenshot terkait. Hasil sebelum perubahan yang benar dipertahankan sebagai bukti batas reproduksi, bukan diklaim sebagai kondisi rusak.

Pada tab lama yang masih menampilkan tampilan polos, lakukan satu hard refresh agar halaman mengambil dependency layout terbaru. Indikator Next.js development di sudut layar terpisah dari desain aplikasi.
