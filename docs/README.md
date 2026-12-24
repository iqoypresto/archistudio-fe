# Dokumentasi Frontend — ArchiStudio (`archistudio-frontend`)

## Panduan lintas aplikasi terbaru — 21 Desember 2026

[Dokumentasi aplikasi ArchiStudio E2E](../../be/docs/DOKUMENTASI-APLIKASI-ARCHISTUDIO-E2E-2026-12-21.md) menyatukan fitur empat role, flow FE–BE, stack, data/API, storage, keamanan, tes, dan operasional berdasarkan source existing. Dokumen utama dimiliki repo BE; dokumen UI/UX rinci tetap berada di FE. Tautan lintas repo ini ditujukan workspace lokal yang menempatkan folder `be` dan `fe` berdampingan.

> **Kepemilikan Dokumen (Strict Split — Opsi A):** Repositori ini adalah **Single Source of Truth** untuk riset pengguna, spesifikasi UI/UX & aksesibilitas, design system, arsitektur App Router/Workspace, roadmap frontend, dan panduan serah terima UI.  
> Kontrak aturan bisnis (`02-prd.md`), skema database (`04-database-erd.md`), dan kontrak endpoint HTTP (`05-api-contract.md`) berada di repositori backend (`archistudio-backend/docs/`).

---

## Dokumen Kontrak Aktif

| Dokumen | Peran & Cakupan |
| :--- | :--- |
| [01-research-and-brief.md](01-research-and-brief.md) | Tujuan produk, persona pengguna Office & Fields, serta keputusan desain awal. |
| [06-ui-design.md](06-ui-design.md) | Peta route `(office)` & `(fields)`, spesifikasi layar, 4 async states, dan standar aksesibilitas WCAG 2.1 AA. |
| [07-development-plan.md](07-development-plan.md) | Backlog fitur, breakdown task, dan checklist verifikasi E2E/UAT. |
| [ARSITEKTUR-FE.md](ARSITEKTUR-FE.md) | Struktur `src/core/`, `src/shared/`, `src/app/`, dan `src/workspaces/`. |
| [TREE-SRC-FE.md](TREE-SRC-FE.md) | Peta pohon berkas sumber frontend. |
| [api-integration.md](api-integration.md) | Pedoman integrasi FE ↔ BE: namespace surface, cookie/CSRF, `QUERY_KEYS`, invalidasi cache, dan pola `CachedAsyncStateView`. |

## Design System & Handover

| Dokumen | Kegunaan |
| :--- | :--- |
| [design-system/DESIGN-OFFICE.md](design-system/DESIGN-OFFICE.md) | Arah visual, token `:root` dark mode, dan panduan komponen Office Surface. |
| [design-system/DESIGN-SITE-MANAGER.md](design-system/DESIGN-SITE-MANAGER.md) | Panduan desain, tema, dan perilaku UI workspace Site Manager. |
| [handover/SERAH-TERIMA-TIM-2026-12-14.md](handover/SERAH-TERIMA-TIM-2026-12-14.md) | Catatan serah terima tim dan checklist smoke test terbaru. |

## Arsip Historis (Bukan Kontrak Aktif)

- `archive/2026-12/` — Catatan revisi UI/loading/filter/splash harian dan audit checkpoint historis.
- `archive/history/` — Peta struktur FE sebelum refactor workspace.

## Aturan Sumber Kebenaran

1. Jika terjadi perbedaan: **keputusan produk terbaru pengguna → kode sumber aktual → dokumen kontrak aktif di root `docs/` ini**.
2. Perubahan kontrak API/domain selalu dirujuk dari `archistudio-backend/docs/02-prd.md` dan `archistudio-backend/docs/05-api-contract.md`.
3. Jangan menyimpan salinan `04-database-erd.md` atau runbook database BE di repositori frontend.

## Pembaruan SPV — 15–16 Desember 2026

- [Design MD Supervisor](../DESIGN-SUPERVISOR.md) — implementasi, standar desain, dan pekerjaan terbuka.
- [Penyelarasan desain dan kewajiban](PENYELARASAN-DESAIN-DAN-KEWAJIBAN-SPV-2026-12-15.md).
- [Drawer akun dan daftar laporan](REVISI-AKUN-LAPORAN-RIWAYAT-SPV-2026-12-15.md).
- [Pemuatan CSS development](PERBAIKAN-PEMUATAN-CSS-SPV-2026-12-15.md).
- [Hierarki riwayat dan detail](REVISI-DETAIL-DAN-HIERARKI-RIWAYAT-SPV-2026-12-15.md).
- [Keuangan, pagination, dan loading](REVISI-KEUANGAN-PAGINATION-LOADING-SPV-2026-12-15.md).
- [Timeout penyimpanan dan unggah batch](PERBAIKAN-TIMEOUT-SIMPAN-DAN-BATCH-KEUANGAN-SPV-2026-12-15.md).
