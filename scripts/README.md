# Scripts development FE

- `remediation-lighthouse.mjs`: audit halaman lintas role dan pengukuran query. Memerlukan akun uji yang sudah dikonfigurasi, browser lokal, BE/FE berjalan, serta akses metadata DB. Tidak mengganti password akun.
- `archive/merge-remediation-results.mjs`: alat historis untuk menggabungkan laporan audit 30 November 2026. Path input/output tanggalnya tetap; bukan bagian build/test aktif. Jalankan hanya ketika memang memproses dataset historis tersebut.

Jalankan script dari direktori `fe`. Skrip tidak berjalan otomatis saat server aplikasi dimulai. Hasil audit yang ada tetap dipertahankan.

Browser driver untuk audit menggunakan dependency yang disediakan Lighthouse, tanpa menambahkan package baru. `knip.json` menandai script audit aktif sebagai entry dan mengecualikan alat arsip historis. Sebelum production, tinjau kebutuhan dan izin alat development secara terpisah.
