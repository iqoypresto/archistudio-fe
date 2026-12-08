# Dokumentasi kerja tim — ArchiStudio FE

Status: disinkronkan dengan BE `develop` `a4a8328` dan FE `develop` `57677bd` pada 8 Desember 2026. BE dan FE adalah dua repo Git; salinan dokumen lintas sistem `00`–`07` dan audit berada di masing-masing repo agar setiap tim memperoleh kontrak sama ketika kedua perubahan docs di-commit dan di-push.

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

Koreksi setelah peninjauan pengguna: revisi laporan SPV yang muncul pada PRD lama **dibatalkan oleh tim**, bukan fitur tertinggal. Ekspor expense saat ini CSV. Dokumen aktif memuat aktor, aturan dan acceptance criteria, matriks role, model/constraint, route, layar serta rencana uji E2E yang lebih rinci daripada ringkasan audit awal. `TREE-SRC-FE.md` dibuat ulang dari seluruh file source yang dilacak Git.

Jika ada perbedaan: keputusan produk terbaru pengguna → kode untuk fakta implementasi → dokumen aktif ini. Kebutuhan yang belum ada pada kode ditandai gap, tidak diasumsikan selesai. Perubahan lintas sistem harus memperbarui salinan di kedua repo pada pekerjaan yang sama. Jangan commit `.env`/credential.
