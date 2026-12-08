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

Access/refresh token berada dalam cookie HttpOnly. CSRF disimpan di memori. Profil dipulihkan melalui `/auth/me`; credential tidak disimpan di localStorage. Penghapusan credential localStorage lama tetap dipertahankan untuk transisi. Draft laporan lokal tetap digunakan untuk membantu pemulihan formulir.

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

Verifikasi terakhir: **20 suite, 76 tes**. Pengujian mencakup auth, routing, API client, upload, cache privat, form, izin UI, dokumen dan PDF.

`upload-client.test.mts` memeriksa callback/progres/signal, pembatalan sesi ketika upload gagal, serta penerusan signal pada status request. Pengujian laporan dan arsip memeriksa kontrak BE, tanpa helper cutoff atau pengelompokan bisnis di FE.

Knip mengenali script Lighthouse manual, login splash yang dimuat melalui URL, serta import CSS. Ekspor API library pada sejumlah primitive UI sengaja dipertahankan. Script audit historis dikecualikan dari analisis source aktif, bukan dihapus.

Lihat [panduan scripts](scripts/README.md) dan [catatan implementasi](docs/IMPLEMENTASI-REVISI-ARSITEKTUR.md).
