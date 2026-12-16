# Panduan Integrasi API & State Frontend (`archistudio-frontend`)

> Ringkasan konvensi konsumsi API backend pada `archistudio-frontend`.  
> Sumber kebenaran detail endpoint, payload, dan kode error (`AppErrors`) tetap berada pada `archistudio-backend/docs/05-api-contract.md`.

---

## 1. Pemetaan Namespace Surface

Seluruh pemanggilan API wajib memakai helper `apiSurfacePath(surface, path)` dari `src/core/api/api-surface.ts`:

| Surface FE | Prefix Route UI | Prefix Endpoint BE | Role Diizinkan |
| :--- | :--- | :--- | :--- |
| `office` | `/office/*` | `/api/v1/office/*` | `OWNER`, `ADMIN` |
| `supervisor` | `/fields/supervisor/*` | `/api/v1/fields/supervisor/*` | `SUPERVISOR` |
| `site-manager` | `/fields/site-manager/*` | `/api/v1/fields/site-manager/*` | `SITE_MANAGER` |
| `shared` | Auth & File stream | `/api/v1/auth/*`, `/api/v1/uploads/*`, `/api/v1/files/*` | Sesuai sesi aktif |

## 2. Autentikasi, Cookie, & CSRF

- Sesi menggunakan HTTP-only cookie + header CSRF yang dikelola oleh `src/core/api/http-client.ts`.
- `AuthBootstrap` wajib menyingkronkan `meQuery.data` ke `useAuthStore` sebelum membuka guard anak (`OfficeRouteGuard` / `FieldsRouteGuard`) agar hard reload / direct URL tidak memicu redirect palsu.
- Unduhan biner (PDF/CSV/XLSX) wajib menggunakan `responseType: "blob"` dengan parser error JSON blob (`parseBinaryError` / `throwPdfError`) agar pesan error BE (`400`/`409`/`422`/`429`) terbaca jelas.

## 3. Aturan Query Keys & Invalidasi Lintas Modul

Seluruh query key terpusat di `src/core/api/query-keys.ts`. Mutasi yang memengaruhi metrik lintas halaman wajib meng-invalidate kunci terkait:

| Mutasi | Wajib Invalidate |
| :--- | :--- |
| Tambah/ubah/nonaktifkan Anggota (`users`) | `QUERY_KEYS.users.all` **dan** `QUERY_KEYS.dashboard.all` |
| Catat/ubah Pembayaran Freelance (`payments`) | `QUERY_KEYS.payments.all` **dan** `QUERY_KEYS.dashboard.all` |
| Kontrak/cicilan/void Agent (`agentPayments`) | `QUERY_KEYS.agentPayments.all` **dan** `QUERY_KEYS.dashboard.all` |
| Upload/arsip Drawing, tambah Comms, upload/hapus Document Out | Kunci fitur terkait **dan** `QUERY_KEYS.projects.detail("office", projectId)` |

## 4. Standar Filter, Debounce, & `CachedAsyncStateView`

- Input pencarian teks wajib memakai `useDebouncedValue` (300ms) dan meneruskan `AbortSignal` ke `api.get`.
- Tombol **Reset Filter** tidak boleh memicu race condition dengan `debouncedSearch` lama (sinkronkan state lokal dan abaikan efek debounce saat sedang di-reset).
- Halaman dengan filter/pagination wajib memakai `CachedAsyncStateView` + `scoped-placeholder` (`placeholderData: keepPreviousData` hanya dalam scope yang aman) agar kontrol filter tetap *mounted* tanpa flicker penuh, namun tidak menampilkan data basi saat terjadi error otorisasi (`401`/`403`) atau pergantian scope proyek.
- Seluruh form tanggal default wajib memakai zona waktu bisnis proyek / `getTodayInJakarta()` (`src/shared/lib/formatters.ts`), **bukan** `new Date().toISOString().slice(0, 10)` (UTC).
