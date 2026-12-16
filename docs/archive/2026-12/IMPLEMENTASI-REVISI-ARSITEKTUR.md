# Implementasi dan pembersihan frontend

Catatan lintas repo berada di [repository BE](https://github.com/iqoypresto/archistudio-be/blob/develop/docs/IMPLEMENTASI-REVISI-ARSITEKTUR.md). Ini catatan implementasi, sedangkan [indeks dokumen aktif](README.md) dan [audit E2E](AUDIT-E2E-2026-12-08.md) menunjukkan kondisi saat ini.

Frontend memakai cookie HttpOnly, CSRF, pemulihan profil dari BE dan namespace API per role. Seluruh kontrak tipe dan workspace tetap terpisah.

Pembersihan menghapus hook mutasi dan helper bisnis lama yang tidak dipakai, menyederhanakan parameter upload, merapikan export serta memperbarui konfigurasi Knip. Script Lighthouse tetap tersedia; merger audit lama dipindah ke `scripts/archive/`.

Verifikasi pembersihan saat itu: 76 tes pada 20 suite, typecheck, lint, Knip dan build produksi 46 halaman lulus. Kemudian perubahan di-commit, di-push, dan di-merge ke `develop`. Migrasi dan perubahan data bisnis belum dilakukan melalui pekerjaan tersebut.
