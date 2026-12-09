# ArchiStudio Frontend

Next.js App Router untuk Office, Supervisor dan Site Manager. Backend menjadi sumber aturan bisnis, otorisasi, status, filter dan urutan laporan. Frontend menampilkan respons dan mengelola interaksi/formulir.

## Struktur

```text
src/
├── app/                 # Halaman, layout dan bootstrap auth
├── core/                # HTTP client, auth, query keys dan kontrak dasar
├── shared/              # Komponen UI dan helper presentasi
└── workspaces/
    ├── office/
    └── fields/
        ├── supervisor/
        └── site-manager/
```

UI, hook, controller dan kontrak tipe khusus workspace tetap terpisah. Pembersihan tidak menggabungkan kontrak lintas role.

## Konfigurasi dan auth

Gunakan `NEXT_PUBLIC_API_URL=/api/v1` dengan `API_PROXY_TARGET` server-side untuk proxy origin yang sama. BE CORS_ORIGIN harus sesuai origin publik FE. Produksi memerlukan HTTPS.

Access/refresh token berada dalam cookie HttpOnly. CSRF disimpan di memori. Profil dipulihkan melalui `/auth/me`; credential tidak disimpan di localStorage. Penghapusan credential localStorage lama tetap dipertahankan untuk transisi. Isian laporan sementara dipisahkan per user/area/tanggal di sessionStorage. Logout/auth terminal/ganti akun membersihkan isian, cache/URL privat dan request upload, dengan generation guard dan sinyal logout antartab.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server development. |
| `npm run build` | Build produksi Next.js. |
| `npm run start` | Jalankan build produksi. |
| `npm run typecheck` | Validasi TypeScript tanpa emit. |
| `npm run lint` | ESLint termasuk aturan batas workspace. |
| `npm run test` | Pengujian Node bawaan dengan dukungan alias TypeScript. |
| `npm run audit:knip` | Audit file/export/dependency yang tidak dipakai. |

## Pengujian

Verifikasi terakhir: **25 suite, 98 tes** (9 Desember 2026). Pengujian mencakup auth, routing, API client, upload, cache privat, form, izin UI, dokumen dan PDF.

`upload-client.test.mts` memeriksa callback/progres/signal, pembatalan sesi ketika upload gagal, serta penerusan signal pada status request. Pengujian laporan dan arsip memeriksa kontrak BE, tanpa helper cutoff atau pengelompokan bisnis di FE.

Knip mengenali script Lighthouse manual, login splash yang dimuat melalui URL, serta import CSS. Ekspor API library pada sejumlah primitive UI sengaja dipertahankan. Script audit historis dikecualikan dari analisis source aktif, bukan dihapus.

Lihat [panduan scripts](scripts/README.md) dan [catatan implementasi](docs/IMPLEMENTASI-REVISI-ARSITEKTUR.md).

## Perbaikan unggah/laporan — 9 Desember 2026

Form SPV menerima maksimal **15 foto** JPG/JPEG/PNG/HEIC/HEIF; HEIC memakai placeholder sebelum konversi BE. Dua worker upload, timeout completion 60 detik, dan retry terbatas mengurangi beban/request ganda. Dua konfirmasi existing (review langkah 3 dan modal kirim) tetap dipakai; laporan terkirim tidak mempunyai revisi/pembatalan. Policy SM dan upload Drawing/Comms tetap terpisah.

PDF masih dibuat BE; preview browser tidak dijadikan sumber PDF. Timeout FE 75 detik, cache hasil privat ditangani BE. Dashboard hanya Owner memicu POST maintenance terpisah setelah data tampil; kegagalan maintenance tidak menghambat halaman. Tidak dibuat role Developer atau cron baru.

Untuk paket terbaru, ambil pasangan BE/FE `develop`; bagian ini menjelaskan hardening upload sebelumnya. Untuk checkout baru, `npm ci` dari lockfile; konfigurasi proxy tetap seperti sebelumnya. Pastikan BE sudah mendapat migrasi integritas sebelum memakai FE baru. Tes/typecheck/lint/build FE lulus (46 halaman statis); **pengujian manual belum dijalankan**. Lihat [dokumen tim](docs/README.md), [implementasi](docs/IMPLEMENTASI-PERBAIKAN-UPLOAD-DAN-LAPORAN-2026-12-09.md) dan [checklist manual](docs/UJI-MANUAL-UPLOAD-LAPORAN-2026-12-09.md).

## Paket SPV — 9 Desember 2026

Baca [catatan rilis tim](docs/CATATAN-RILIS-SPV-2026-12-09.md) untuk Home, laporan/riwayat, keuangan, tiga picker DD/MM/YYYY, perlindungan Back, batas 10 bukti, hasil pengujian dan urutan deployment pasangan FE–BE. Migrasi/backfill database terhubung sudah terverifikasi; lingkungan lain tetap harus menjalankan migrasi yang diperlukan. Uji manual akun/perangkat nyata dicatat terpisah.
