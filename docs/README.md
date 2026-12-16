Perbaikan SPV terbaru: [timeout commit dan batch bukti Keuangan](PERBAIKAN-TIMEOUT-SIMPAN-DAN-BATCH-KEUANGAN-SPV-2026-12-15.md).

# Dokumentasi kerja tim — ArchiStudio FE

SPV terbaru: [Keuangan, pagination, loading dan nama bukti](REVISI-KEUANGAN-PAGINATION-LOADING-SPV-2026-12-15.md).

Revisi SPV terbaru: [hierarki riwayat, detail laporan dan batas navigasi](REVISI-DETAIL-DAN-HIERARKI-RIWAYAT-SPV-2026-12-15.md).

Perbaikan pemuatan tampilan SPV di development: [CSS layout, refresh dan hot reload](PERBAIKAN-PEMUATAN-CSS-SPV-2026-12-15.md).

Acuan desain per workspace: [Design MD Supervisor](../DESIGN-SUPERVISOR.md) dan [Design MD Site Manager](../DESIGN-SITE-MANAGER.md). Dokumen Supervisor memisahkan implementasi dan verifikasi 15 Desember 2026, standar visual yang diterapkan, dan pekerjaan terbuka; spesifikasi lintas sistem tetap pada dokumen aktif 00–07 beserta addendum.

Perubahan SPV terbaru: [penyelarasan desain dan kewajiban belum dibuat](PENYELARASAN-DESAIN-DAN-KEWAJIBAN-SPV-2026-12-15.md).

Pembaruan tampilan terbaru: [drawer akun, Laporan Harian dan Riwayat SPV](REVISI-AKUN-LAPORAN-RIWAYAT-SPV-2026-12-15.md).

## Paket tim terbaru — 14 Desember 2026

Mulai dari [Serah terima Fields SM/SPV dan auth](SERAH-TERIMA-TIM-2026-12-14.md): ringkasan perubahan, cara mengambil `develop` FE/BE, migrasi/client Prisma, batas seed dan checklist smoke tim. Paket laporan terbaru: 159 tes FE, 281 tes BE (maxWorkers=4), typecheck dan lint terkait lulus. Build production paket laporan terbaru belum diulang. Rujukan perilaku aktif ada di PRD, desain sistem, kontrak API, UI dan development plan; bukti/checklist ada di panduan uji unggah existing. Catatan tanggal sebelumnya adalah checkpoint historis.


## Perubahan schema dan seed — 13 Desember 2026

Lihat [PERBAIKAN-SCHEMA-DAN-SEED-2026-12-13.md](PERBAIKAN-SCHEMA-DAN-SEED-2026-12-13.md) untuk keputusan terbaru. Lokasi per laporan harian dan ReportUnlock dikeluarkan dari source/schema target; lokasi proyek tetap ada. Seed baru melakukan reset tabel aplikasi secara eksplisit dan memakai username role. Generate, migrasi, seed, dan validasi constraint baru belum dijalankan serta menunggu persetujuan pengguna. Catatan lama di bawah bersifat historis bila bertentangan dengan perubahan ini.


## Implementasi SM — 10 Desember 2026

Paket SM telah diimplementasikan pada branch lokal `feat/site-manager-e2e` BE/FE. [IMPLEMENTASI-SM-E2E-2026-12-10.md](IMPLEMENTASI-SM-E2E-2026-12-10.md) adalah sumber status terbaru: kode fitur, DTO/schema, tampilan berbasis prototipe dan bukti tes. Migrasi diuji pada PostgreSQL dummy lokal; belum diterapkan ke database aplikasi. Belum commit/push/deploy. Server FE/BE audit dihentikan atas permintaan pengguna.

[Rancangan awal](RANCANGAN-PERBAIKAN-SM-2026-12-10.md) dan [template XLSX dua sheet](references/site-manager/Laporan_Pengeluaran_SM_ArchiStudio_Efektif.xlsx) tetap tersimpan. Catatan baseline lama tentang XLSX/akses susulan yang belum diputuskan digantikan oleh delta SM ini; fakta dan gate SPV/Office lain tetap berlaku. Shared hanya disentuh untuk kebutuhan lintas modul yang disebutkan pada laporan implementasi.

Status terbaru 9 Desember 2026: paket perbaikan SPV telah diimplementasikan pada working tree `develop` BE dan FE, tanpa commit/push/deploy oleh agen. Kedua repo menyimpan kontrak, rancangan, hasil verifikasi, dan panduan manual di docs masing-masing. Uji manual SPV/SM akan dijalankan pengguna; hasil otomatis dan DB baca saja dipisahkan dari hasil browser.

| Dokumen aktif | Kegunaan |
| --- | --- |
| [00-project-config.md](00-project-config.md) | Konfigurasi dan batas repositori. |
| [01-research-and-brief.md](01-research-and-brief.md) | Keputusan pengguna dan pertanyaan terbuka. |
| [02-prd.md](02-prd.md) | Kebutuhan dan status kode, termasuk gap. |
| [03-system-design.md](03-system-design.md) | Desain FE–BE, auth, scope, upload. |
| [04-database-erd.md](04-database-erd.md) | Model dan gate migrasi BE. |
| [05-api-contract.md](05-api-contract.md) | Route HTTP yang aktif. |
| [06-ui-design.md](06-ui-design.md) | Peta layar dan tanggung jawab UI. |
| [07-development-plan.md](07-development-plan.md) | Backlog dan gate rilis. |
| [ARSITEKTUR-FE.md](ARSITEKTUR-FE.md) | Struktur FE saat ini. |
| [TREE-SRC-FE.md](TREE-SRC-FE.md) | Tree source ringkas. |
| [AUDIT-E2E-2026-12-08.md](AUDIT-E2E-2026-12-08.md) | Temuan audit dan batas verifikasi. |

`history/` menyimpan peta sebelum refactor. Dokumen visual seperti `supervisor-mobile-redesign-plan.md`, `supervisor-direct-submit.md`, `login-splash-motion.md` dan wireframe adalah referensi desain pada tanggal dibuat; cek route dan aturan saat ini pada `06` dan source sebelum dipakai untuk implementasi baru. Catatan implementasi adalah laporan historis.

Koreksi setelah peninjauan pengguna: revisi laporan SPV yang muncul pada PRD lama **dibatalkan oleh tim**, bukan fitur tertinggal. Ekspor expense SPV tetap CSV; pengeluaran SM mendukung XLSX sesuai cakupan periode/filter. Lihat panduan serah terima terbaru. Dokumen aktif memuat aktor, aturan dan acceptance criteria, matriks role, model/constraint, route, layar serta rencana uji E2E yang lebih rinci daripada ringkasan audit awal. `TREE-SRC-FE.md` dibuat ulang dari seluruh file source yang dilacak Git.

Jika ada perbedaan: keputusan produk terbaru pengguna → kode untuk fakta implementasi → dokumen aktif ini. Kebutuhan yang belum ada pada kode ditandai gap, tidak diasumsikan selesai. Perubahan lintas sistem harus memperbarui salinan di kedua repo pada pekerjaan yang sama. Jangan commit `.env`/credential.

## Paket perbaikan unggah/laporan aktif

| Dokumen | Isi |
| --- | --- |
| [Rancangan keputusan](RANCANGAN-PERBAIKAN-UPLOAD-DAN-LAPORAN-2026-12-09.md) | Seluruh keputusan D-01–D-11 dan sembilan kelompok perbaikan. |
| [Implementasi dan bukti](IMPLEMENTASI-PERBAIKAN-UPLOAD-DAN-LAPORAN-2026-12-09.md) | File/protokol, batas aktual, 164 tes BE/78 FE, tes PostgreSQL lokal, migrasi, kapasitas dan batas verifikasi. |
| [Uji manual tim](UJI-MANUAL-UPLOAD-LAPORAN-2026-12-09.md) | UM-01–UM-15, semua belum dijalankan; persiapan, hasil yang diharapkan dan bukti yang perlu dicatat. |
| [Runbook cleanup](report-upload-cleanup.md) | POST Owner, cooldown/batch/lease, perlindungan referensi dan konsekuensi tanpa cron. |

Audit 8 Desember dan catatan implementasi arsitektur sebelumnya adalah snapshot historis. Untuk unggah/laporan, keputusan 9 Desember dan kontrak `00–07` yang diperbarui menggantikan kuota 10/cleanup terjadwal pada dokumen lama. Role Developer tetap hanya catatan diskusi tim.

## Paket SPV terbaru — 9 Desember 2026

Paket perubahan SPV pada branch `develop` mengikuti persetujuan terbaru. Baca [rancangan](RANCANGAN-PERBAIKAN-SPV-2026-12-09.md), [hasil implementasi/verifikasi](IMPLEMENTASI-PERBAIKAN-SPV-2026-12-09.md), dan [uji manual pengguna](UJI-MANUAL-SPV-2026-12-09.md). Bagian historis di atas mencatat branch/status pada saat ditulis.

Audit lanjutan: [Query SPV E2E dan keputusan Prisma/hybrid](AUDIT-QUERY-SPV-2026-12-09.md).

Revisi terbaru: [Persiapan bukti pengeluaran, modal dan redirect SPV](REVISI-BUKTI-PENGELUARAN-SPV-2026-12-09.md).

Revisi lanjutan: [Modal responsif dan validasi tanggal pengeluaran](REVISI-MODAL-DAN-TANGGAL-SPV-2026-12-09.md).

Terbaru: [Tanggal DD/MM/YYYY, Back perangkat dan 10 bukti SPV](IMPLEMENTASI-TANGGAL-BACK-DAN-10-BUKTI-SPV-2026-12-09.md) — migrasi/backfill database terhubung sudah terverifikasi; uji manual tetap terpisah.

Status tim dan langkah deployment: [Catatan rilis SPV 9 Desember 2026](CATATAN-RILIS-SPV-2026-12-09.md).

Perbaikan lanjutan: [warning instant Login dan semantik link Base UI](PERBAIKAN-WARNING-LOGIN-DAN-LINK-2026-12-14.md), termasuk tombol kewajiban, bantuan dan kembali.
