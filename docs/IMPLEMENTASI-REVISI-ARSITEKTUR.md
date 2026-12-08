# Implementasi dan pembersihan frontend

Catatan lintas repo yang aktif dipelihara di [repository BE](https://github.com/iqoypresto/archistudio-be/blob/refactor/backend-architecture-revision/docs/IMPLEMENTASI-REVISI-ARSITEKTUR.md). Untuk checkout lokal, buka `be/docs/IMPLEMENTASI-REVISI-ARSITEKTUR.md`; perubahan lokal belum dipublikasikan sampai commit/push berikutnya.

Frontend memakai cookie HttpOnly, CSRF, pemulihan profil dari BE dan namespace API per role. Seluruh kontrak tipe dan workspace tetap terpisah.

Pembersihan menghapus hook mutasi dan helper bisnis lama yang tidak dipakai, menyederhanakan parameter upload, merapikan export serta memperbarui konfigurasi Knip. Script Lighthouse tetap tersedia; merger audit lama dipindah ke `scripts/archive/`.

Verifikasi pembersihan: 76 tes pada 20 suite, typecheck, lint, Knip dan build produksi 46 halaman lulus. Detail pemeriksaan dan batas verifikasi ada pada `be/docs/HASIL-PEMBERSIHAN-REFACTOR.md` di checkout workspace. Tidak ada commit/push, migrasi atau perubahan data bisnis selama pembersihan.
