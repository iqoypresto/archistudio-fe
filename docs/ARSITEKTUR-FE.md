# Peta arsitektur FE aktif

Snapshot 8 Desember 2026; [versi sebelum refactor](history/ARSITEKTUR-FE-2026-12-07.md) adalah riwayat dan masih menyebut Bearer/localStorage.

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
