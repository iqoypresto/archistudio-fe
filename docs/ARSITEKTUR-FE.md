# Peta arsitektur FE aktif

Snapshot diperbarui 9 Desember 2026; [versi sebelum refactor](history/ARSITEKTUR-FE-2026-12-07.md) adalah riwayat dan masih menyebut Bearer/localStorage.

```text
fe/src/
├── app/                         # App Router: login, office, fields
├── core/
│   ├── api/http-client.ts        # Axios, cookie, CSRF, refresh, error
│   ├── auth/                     # profil memori, role, hooks
│   └── types/                    # kontrak dasar
├── shared/                      # komponen UI dan helper presentasi
└── workspaces/
    ├── office/                  # fitur dan shell Owner/Admin
    └── fields/
        ├── supervisor/          # fitur dan shell SPV
        └── site-manager/        # fitur dan shell SM
```

Route groups `(auth)`, `(office)`, `(fields)` tidak muncul di URL; URL kanonis `/office/*`, `/fields/supervisor/*`, `/fields/site-manager/*`. `AuthBootstrap` mengambil `/auth/me` dan mengarahkan role. API client memakai `withCredentials`, menyimpan CSRF di memori, refresh bersamaan dibagi, dan Web Locks antar-tab bila tersedia. Auth store hanya menyimpan profil di memori serta menghapus key credential lama di `localStorage`; draf laporan di `sessionStorage` tidak berisi token auth.

Halaman memanggil komponen workspace → hook React Query → modul API fitur → `http-client.ts` → BE. FE membantu input/UX dan membaca DTO. BE menetapkan hak akses, kewajiban, keterlambatan, urutan dan filter. Kontrak tipe masing-masing workspace dipertahankan terpisah sesuai keputusan pengguna. Cache privat dibersihkan saat sesi berakhir/pergantian user. `next.config.ts` memasang same-origin API rewrite bila `NEXT_PUBLIC_API_URL` relatif dan CSP Report-Only; production masih perlu audit browser/HTTPS.

Lihat [peta route UI](06-ui-design.md), [kontrak API](05-api-contract.md), [tree source](TREE-SRC-FE.md), dan [audit E2E](AUDIT-E2E-2026-12-08.md).

## Alur komponen dan request

```text
src/app/(office|fields|auth)/.../page.tsx
  -> komponen dan shell src/workspaces/<role>/features/<fitur>/
  -> hook React Query pada fitur
  -> modul api/*.api.ts pada fitur
  -> src/core/api/http-client.ts
  -> /api/v1/office atau /api/v1/fields/<role> di BE
  -> service/repository BE dan DB
```

`app/page.tsx` serta layout role menghubungkan halaman dengan shell yang benar. `core/auth/auth.store.ts` menyimpan profil dan hidrasi di memori; `core/auth/auth.hooks.ts` membaca profil dari BE. Form memakai React Hook Form dan Zod untuk memberi umpan balik awal. Validasi FE tidak menggantikan pemeriksaan Zod, role, assignment atau transaksi pada BE.

## Peta folder dan tanggung jawab

| Bagian | Isi utama | Catatan batas |
| --- | --- | --- |
| `src/app` | Root layout, CSS, route group login/office/fields, `AuthBootstrap` | Route group bukan segmen URL; page menghubungkan ke komponen fitur. |
| `src/core/api` | Axios, error, file/upload, path surface | Cookie/CSRF/refresh terpusat; tidak ada Bearer. |
| `src/core/auth` dan `src/core/types` | API/hook auth, store memori, role dan kontrak dasar | Credential localStorage lama dihapus; profil bukan otoritas izin akhir. |
| `src/shared` | UI primitives, state view, helper presentasi | Tidak membuat status late/scope sendiri. |
| `src/workspaces/office` | Shell dan fitur dashboard, projects, reports, members, finance, HR | Owner/Admin, hak mutasi BE tetap spesifik. |
| `src/workspaces/fields/supervisor` | Shell mobile, home, projects, reports, history, finance | Satu area aktif dan urutan laporan dari BE. |
| `src/workspaces/fields/site-manager` | Shell, home, projects, weekly/urgent, SPV reports, finance | Beberapa area, kewajiban dan scope dari BE. |

Kontrak tipe area, komunikasi, drawing, expense dan laporan tetap berada dalam workspace yang menggunakannya. Keputusan pengguna sebelumnya tidak mengizinkan penggabungan tipe/controller yang hanya tampak duplikat tanpa desain rinci.

## Session dan cache

Pada login, FE mengambil CSRF, mengirim identifier/password dan menerima profil serta cookie HttpOnly yang tidak dapat dibaca JavaScript. `AuthBootstrap` memulihkan user lewat `/auth/me` saat halaman dimuat ulang. `http-client.ts` mengirim `withCredentials`, menambah `X-CSRF-Token` untuk mutasi, mencoba ulang CSRF invalid satu kali, dan mengoordinasikan refresh ketika access habis. Web Locks digunakan bila browser menyediakannya; bila tidak, fallback tetap memakai refresh bersama dalam satu halaman. Error auth terminal membersihkan sesi dan cache privat; error jaringan biasa tidak disamakan dengan logout.

Draf form SPV di `sessionStorage` menyimpan pekerjaan yang belum dikirim agar pengguna dapat melanjutkan setelah perpindahan layar. Itu bukan sesi server atau izin submit, dan tidak menyimpan access/refresh token. File preview/cache privat dibersihkan saat logout atau user berubah. Semua data daftar/status dimuat ulang dari BE melalui React Query.

## Kontrak UI terhadap aturan bisnis

FE menampilkan `nextAllowedReportDate`, `wouldBeLate`, `canCreate` dan `blockedReason` yang diberikan BE. Tombol dapat dinonaktifkan saat tanggal bukan yang tertua, tetapi BE mengulang pemeriksaan pada `POST /reports/submit`. FE tidak menghitung sendiri cutoff WIB atau kewajiban mingguan sebagai keputusan final. Filter dashboard, arsip, drawing, comms dan agregasi expense juga meminta hasil BE. Revisi laporan tidak memiliki tombol/alur karena sengaja dibatalkan.

Office dan SM mengunduh export expense sebagai Blob bernama `pengeluaran-<weekStart>.csv`. BE mengirim `text/csv`; format tersebut dapat dibuka Excel tetapi bukan workbook `.xlsx`. Halaman laporan SM weekly dan urgent terpisah dalam payload/route walaupun berada pada pengalaman laporan yang sama.

## Konfigurasi Next dan batas verifikasi

`next.config.ts` memakai rewrite `/api/:path*` ke `API_PROXY_TARGET` bila `NEXT_PUBLIC_API_URL` relatif, header keamanan dasar, dan CSP **Report-Only**. Mode satu origin mengurangi masalah cookie lintas situs; produksi tetap memerlukan HTTPS, CORS yang tepat, uji cookie pada browser target, dan evaluasi CSP enforcement. Tes FE memakai Node test runner; audit terakhir mencatat 20 suite/78 test lulus dan build 46 halaman. Hasil itu tidak menguji perilaku nyata pada semua viewport, koneksi Drive atau database production.

## Modul perbaikan unggah/laporan

`core/auth/auth-lifecycle.ts` mengelola auth generation, abort signal, penghapusan draft privat dan broadcast logout. `auth.store.ts` serta `shared/providers/AppProviders.tsx` menghubungkannya ke cache/session serta event antartab. `core/api/upload.api.ts` menggabungkan signal pemanggil dengan signal sesi dan memberi completion timeout/retry terbatas.

Fitur reports SPV memisahkan penyimpanan sementara per akun (`supervisor-report-session.ts`, `use-report-draft.ts`), policy foto (`photo-queue.schema.ts`), dua worker upload (`report-photo-queue.ts`, `use-photo-upload-queue.ts`), serta alur editor existing (`report-form-flow.ts`). `PhotoUploadQueue` dan `ReportReview` menangani HEIC dengan placeholder bila belum dapat dipreview. Kuota 15 serta format baru mengikuti BE; JPEG/PNG dikompresi FE, HEIC dinormalisasi BE.

`office/features/dashboard/hooks/use-owner-maintenance.ts` memanggil API maintenance hanya untuk Owner setelah data utama siap; error tidak menahan dashboard. `office/features/daily-reports/api/pdf-export.api.ts` memakai timeout 75 detik; cache PDF privat tetap BE, bukan cache gambar preview FE. [Checklist browser](UJI-MANUAL-UPLOAD-LAPORAN-2026-12-09.md) belum dijalankan.
