# Design MD — ArchiStudio Supervisor

Status: dokumentasi implementasi FE berdasarkan pembacaan source pada **15 Desember 2026**. Cakupan: workspace `SUPERVISOR` (SPV), route terkait, serta komponen shared yang dipakai langsung.

Dokumen ini menjadi titik masuk desain SPV, setara fungsi `DESIGN-SITE-MANAGER.md` untuk SM. Bagian 1–13 merekam implementasi yang teramati; bagian 14 memisahkan target yang telah disepakati; bagian 15 mencatat pekerjaan terbuka; bagian 16 menjelaskan batas verifikasi. Penyusunan dokumen tidak mengubah UI, aturan bisnis, atau kontrak API.

> **Pembaruan implementasi 15 Desember 2026.** Standar visual yang disetujui telah diterapkan pada tema SPV; warna Belum Dikirim = bahaya dan Terlambat = peringatan ditetapkan. Overlay sukses SPV tetap gelap, terpisah dari overlay SM. Daftar Laporan kini hanya berisi kewajiban yang belum dibuat. Bukti dan batas pengujian ada pada bagian 16 serta laporan implementasi.

## Daftar isi

1. [Identitas dan hierarki acuan](#1-identitas-dan-hierarki-acuan)
2. [Peta route dan navigasi](#2-peta-route-dan-navigasi)
3. [Shell dan komposisi layar](#3-shell-dan-komposisi-layar)
4. [Fondasi visual dan token](#4-fondasi-visual-dan-token)
5. [Komponen dan kontrol](#5-komponen-dan-kontrol)
6. [Beranda, profil, dan bantuan](#6-beranda-profil-dan-bantuan)
7. [Kewajiban, riwayat, dan detail laporan](#7-kewajiban-riwayat-dan-detail-laporan)
8. [Form laporan dan pemulihan isian](#8-form-laporan-dan-pemulihan-isian)
9. [Unggah, simpan, sukses, dan navigasi keluar](#9-unggah-simpan-sukses-dan-navigasi-keluar)
10. [Keuangan dan bukti pengeluaran](#10-keuangan-dan-bukti-pengeluaran)
11. [Project, Drawing, dan Comms](#11-project-drawing-dan-comms)
12. [State data, media, dan autentikasi](#12-state-data-media-dan-autentikasi)
13. [Responsivitas, aksesibilitas, dan gerak](#13-responsivitas-aksesibilitas-dan-gerak)
14. [Target desain yang sudah disepakati](#14-target-desain-yang-sudah-disepakati)
15. [Perbedaan dan pekerjaan terbuka](#15-perbedaan-dan-pekerjaan-terbuka)
16. [Panduan pemeliharaan dan batas verifikasi](#16-panduan-pemeliharaan-dan-batas-verifikasi)

## 1. Identitas dan hierarki acuan

**Pengguna:** Supervisor konstruksi dengan paling banyak satu area aktif. Pekerjaan utama: memenuhi kewajiban laporan harian, membaca laporan sendiri, mencatat biaya, dan membuka dokumen project yang diizinkan.

**Karakter visual:** aplikasi operasional mobile dengan header gradasi cokelat–terakota, kanvas putih hangat, kartu putih, panel membulat, serta warna semantik untuk status dan kategori biaya. Tema SPV terpisah dari tema SM dan Office.

Urutan acuan mengikuti [README dokumentasi](docs/README.md): keputusan produk terbaru pengguna → source untuk fakta implementasi → spesifikasi aktif dan addendum. Jika target belum terpasang, catat sebagai pekerjaan terbuka; jangan menyebutnya selesai.

- Route: [entry workspace](src/app/(fields)/fields/supervisor/).
- Source desain dan alur: [workspace SPV](src/workspaces/fields/supervisor/).
- Kontrak aktif: [PRD backend](https://github.com/iqoypresto/archistudio-be/blob/develop/docs/02-prd.md), [API backend](https://github.com/iqoypresto/archistudio-be/blob/develop/docs/05-api-contract.md), [UI](docs/06-ui-design.md).
- Pembanding struktur dokumentasi: [Design MD SM](docs/design-system/DESIGN-SITE-MANAGER.md). Desain SM tidak otomatis menjadi keputusan visual SPV.
- [Rencana mobile lama](docs/supervisor-mobile-redesign-plan.md), [direct submit lama](docs/supervisor-direct-submit.md), dan prototipe `../demo-supervisor/` menjadi referensi historis bila berbeda dari source.

Stack pada [manifest](package.json): Next.js App Router, React, Tailwind CSS, shadcn/Base UI, Lucide, TanStack Query, React Hook Form, Zod, Zustand, Motion, dan Lottie. Versi bertanda rentang di manifest tidak membuktikan versi dependency yang terpasang.

## 2. Peta route dan navigasi

Semua sufiks di bawah memakai awalan `/fields/supervisor`. Ada **15 entry `page.tsx`**, yaitu 14 layar dan satu redirect root. [Layout](src/app/(fields)/fields/supervisor/layout.tsx) memasang guard autentikasi workspace. File `layout.tsx` dan `loading.tsx` tidak dihitung sebagai halaman.

| Sufiks | Komponen/hasil | Header | Navigasi bawah |
| --- | --- | --- | --- |
| `/` | Redirect ke `/home` | — | — |
| `/home` | `SupervisorHomeContent` | Utama, sapaan akun | Ya |
| `/reports` | `SupervisorReportObligationsContent` | Utama, Laporan Harian | Ya |
| `/reports/new` | `SupervisorDailyReportFormShell` | Anak, Laporan Baru | Tidak |
| `/reports/[reportId]` | `SupervisorReportDetailContent` | Anak, Detail Laporan | Tidak |
| `/history` | `SupervisorHistoryContent` | Utama, Riwayat Laporan | Ya |
| `/projects` | `SupervisorProjectContent` | Utama, Project | Ya |
| `/projects/[projectId]` | `SupervisorProjectDetailContent` | Anak, Detail Project | Tidak |
| `/projects/[projectId]/drawings` | `SupervisorDrawingList` | Anak, Gambar | Tidak |
| `/projects/[projectId]/comms` | `SupervisorCommsList` | Anak, Comms | Tidak |
| `/finance` | `SupervisorFinancePage` | Utama, Laporan Keuangan | Ya |
| `/finance/new` | `SupervisorExpenseNewPage` | Anak, Catat Pengeluaran | Tidak |
| `/finance/[expenseId]` | `SupervisorExpenseDetailPage` | Anak, Detail Pengeluaran | Tidak |
| `/account` | `SupervisorAccountPage` | Anak, Profil Saya | Tidak |
| `/help` | `SupervisorHelpPage` | Anak, Pusat Bantuan | Tidak |

[Konfigurasi menu](src/workspaces/fields/supervisor/shell/supervisor-nav.config.ts) menetapkan lima tab berurutan: **Beranda, Laporan, Riwayat, Project, Biaya**. Label aksesibilitas tab Biaya adalah Keuangan. Navigasi bawah dan pemicu profil hanya tampil pada lima route utama tersebut. Semua halaman anak memakai tombol Kembali, tanpa profil dan navigasi bawah. Profil/Bantuan memiliki route tersendiri dan dibuka dari drawer akun bawah.

Sumber perilaku: [metadata route](src/workspaces/fields/supervisor/shell/supervisor-loading-route.ts), [shell](src/workspaces/fields/supervisor/shell/SupervisorAppShell.tsx), [bottom navigation](src/workspaces/fields/supervisor/shell/SupervisorBottomNavigation.tsx).

## 3. Shell dan komposisi layar

[SupervisorWorkspaceFrame](src/workspaces/fields/supervisor/shell/SupervisorWorkspaceFrame.tsx) memakai kolom terpusat `max-w-md` (448 px), `min-h-dvh`, `min-w-0`, dan `overflow-x-clip`. Halaman utama menyediakan header/konten sendiri; layar anak mendapat header dari shell. Header mengalir bersama halaman; navigasi bawah memakai posisi fixed.

[SupervisorPageLayout](src/workspaces/fields/supervisor/shell/SupervisorPageLayout.tsx) menyediakan:

- Header utama minimum `11rem`, gradasi tiga titik; header anak memakai gradasi lebih gelap dan tombol Kembali.
- Safe area atas pada header dan tombol menu kanan atas.
- Panel konten memakai radius atas 32 px, padding horizontal 16 px, atas/bawah 24 px dan minimum tinggi `70dvh`.
- Seluruh panel memakai `--spv-panel-overlap: 5rem`; header menyediakan ruang bawah yang mengikuti token itu. Parameter varian lama tetap diterima tanpa menghasilkan offset berbeda.
- Padding bawah main mengikuti ada/tidaknya navigasi; halaman Project memakai ruang lebih besar.

Navigasi bawah lima kolom: lebar viewport dikurangi 32 px, maksimum `26.5rem`, minimum tinggi `5.125rem`, radius panel 32 px, dan jarak bawah `safe-area + 12px`. Item minimum tinggi 64 px; tab aktif memakai gradasi terakota dan teks putih. Tidak memakai pola enam menu horizontal-scroll milik prototipe SM lama.

## 4. Fondasi visual dan token

Status: **standar visual disetujui dan diterapkan pada source 15 Desember 2026**. Pembaruan ini mengikuti bagian 4.2–4.8 pada dokumen revisi pengguna, dengan pemisahan tema SPV dari SM/Office.

### 4.1 Sumber dan pemetaan token

- [supervisor-tokens.css](src/workspaces/fields/supervisor/supervisor-tokens.css): sumber nilai warna, font, skala, radius, spasi dan target sentuh SPV.
- [supervisor-ui.css](src/workspaces/fields/supervisor/supervisor-ui.css): pemetaan token SPV ke variabel umum primitive dan alias project/expense.
- [supervisor-standards.css](src/workspaces/fields/supervisor/supervisor-standards.css): penerapan tipografi, kontrol, portal, panel, dan kalender.
- Shell memasang `.supervisor-mobile.supervisor-ui`; portal SPV memasang `.supervisor-ui`. Token umum `--primary`, `--background`, `--ring`, `--status-*-fg/bg`, dll. mendapatkan nilai SPV dalam scope tersebut.

Primitive di `src/shared/components/ui/` tetap membaca variabel umum. Primitive tidak membaca `--spv-*` secara langsung dan tidak diubah untuk menerapkan tema ini. SM tetap memakai pemetaan `--sm-*`; Office tetap menggunakan temanya sendiri.

| Fungsi | Nilai |
| --- | --- |
| Kanvas / kartu | `#faf8f6` / `#ffffff` |
| Header utama | `#895137` → `#995f40` → `#a06647` |
| Header anak | `#6f4637` → `#7c503e` → `#895b45` |
| Teks utama / sekunder | `#1d1c1b` / `#545454` |
| Aksi / hover | `#9c471d` / `#823b19` |
| Garis / input | `#e8d9cf` / `#fffaf7` |
| Nav aktif | `#b55726` → `#9c471d` |

Salinan hex lama pada form/menu/detail dikonsolidasikan ke token. Deklarasi global legacy untuk kelas SPV membaca token yang sama. Kategori biaya tetap biru/teal/ungu/ochre/hijau netral untuk diagram, garis dan ikon; teks kategori memakai warna teks.

### 4.2 Prinsip implementasi

Gaya ditentukan peran semantik, berlaku pada semua layar SPV. Nilai visual dipusatkan pada token; tidak membuat salinan font/warna per fitur. Scope mencakup modal/sheet/select dan fallback loading. Ketika kebutuhan belum dicakup skala, perbarui standar terlebih dahulu. Dimensi struktur seperti lebar viewer atau ukuran SVG tidak disamakan dengan skala teks.

### 4.3 Tipografi

Judul memakai Plus Jakarta Sans; isi, label, kontrol dan angka memakai Inter. `font-mono` di komponen SPV diganti; angka menggunakan `tabular-nums`. Font global tidak dikurangi bobotnya karena juga dipakai SM/Office; pembagian peran SPV diterapkan dalam scope SPV.

| Peran | Ukuran / tinggi baris | Berat | Font |
| --- | --- | --- | --- |
| Display | 28 / 34 px | 700 | Plus Jakarta Sans |
| Title | 20 / 26 px | 600 | Plus Jakarta Sans |
| Heading | 18 / 24 px | 600 | Plus Jakarta Sans |
| Body | 16 / 24 px | 400; tombol 600 | Inter |
| Label | 14 / 20 px | 500 | Inter |
| Metric | 24 / 28 px | 700 | Inter, tabular |

Ukuran/tinggi baris disimpan sebagai `rem` pada `--spv-fs-*` dan `--spv-lh-*`. Utility `spv-text-*` digunakan komponen; heading kartu/dialog dan kontrol shared mendapat aturan scoped. Tidak ada teks baru di bawah 14 px. Label metrik Beranda adalah label, bukan heading kartu. Nama akun Beranda memakai Display dan membungkus; padding bawah header mengikuti overlap agar tanggal tetap terbaca.

### 4.4 Radius, spasi, dan panel

| Token | Nilai |
| --- | --- |
| `--spv-radius-control` | 12 px |
| `--spv-radius-card` | 16 px |
| `--spv-radius-panel` | 32 px |
| `--spv-radius-pill` | penuh |
| `--spv-panel-overlap` | 5rem |

Spasi memakai kelipatan 4 px; padding halaman/kartu 16 px, jarak kartu 12 px dan antarseksi utama 24 px. Varian parameter overlap lama dipertahankan untuk kompatibilitas pemanggil, tetapi seluruh panel memakai satu token. Header menyesuaikan ruang bawah, bukan offset panel per layar. Utility `spv-radius-*`, `spv-panel-top` dan `spv-panel-side` menggantikan radius lokal.

### 4.5 Target sentuh

`--spv-touch-min: 3rem` dan `spv-touch` menetapkan minimum 48 × 48 px. Scope juga mencakup link, button, input, textarea, select, item pilihan dan tombol tutup portal. Ikon dapat lebih kecil dari area sentuh. Navigasi bawah dan kontrol berdekatan menggunakan gap minimum 8 px.

Kalender tujuh kolom membutuhkan 384 px untuk tujuh target 48 px dan enam gap 8 px. Pada modal sempit, kalender menggulir horizontal dalam region berlabel, disertai petunjuk; halaman tidak melebar dan target tanggal tidak diperkecil.

### 4.6 Status dan overlay sukses

Pemetaan warna berikut **telah disetujui pengguna**, bukan usulan:

| Makna | Latar / teks | Pemakaian |
| --- | --- | --- |
| Sukses | `#e4efdd` / `#356b3b` | Tepat Waktu; project berjalan |
| Peringatan | `#fbefd5` / `#8a5a12` | Laporan sudah dikirim terlambat |
| Bahaya | `#f8e1dc` / `#9b2c1f` | Belum Dikirim; validasi/unggah gagal |
| Info | `#e3e9f2` / `#355a7b` | Project selesai; informasi |
| Netral | `#e9e8ea` / `#4d4a50` | Project persiapan |

Token: `--spv-status-<makna>-bg/fg`; status project menjadi alias Netral/Sukses/Info. Makna tetap disertai teks/ikon. Kartu actionable pada Laporan Harian memakai badge amber Perlu Segera Dibuat sesuai referensi terbaru; kartu terkunci netral. Ini berbeda dari warna metrik Belum Dikirim di Beranda. Label keterlambatan laporan terkirim tetap tersedia di Riwayat/detail/ringkasan.

Overlay sukses SPV tetap **gelap** dan otomatis kembali setelah 2.800 ms. Nilai resep existing dipindahkan ke [token sukses shared](src/shared/components/reports/report-success-tokens.css) melalui variabel umum `--report-success-*`. Wrapper SPV menambahkan scope tipografi SPV. SM memakai `ManagerReportSuccessOverlay` sendiri yang terang dan tidak auto-close; perubahan SPV tidak menggantinya.

Perhitungan kontras sRGB untuk pasangan status menghasilkan 5,18–7,13:1. Putih pada aksi `#9c471d` = 6,30:1; putih pada ujung header `#a06647` = 4,68:1 dan awal nav `#b55726` = 4,82:1. Ini perhitungan pasangan warna solid; opacity, gradasi aktual, fokus, disabled dan kondisi perangkat tetap memerlukan penilaian tersendiri.

### 4.7 Pagar konsistensi

[Aturan ESLint lokal](scripts/eslint-spv-design.mjs) melarang hex literal, ukuran teks arbitrer, radius arbitrer, `font-mono`, dan nama font literal dalam komponen TSX SPV. Scope aturan tidak mencakup Office/SM. Nilai CSS tetap ditinjau terhadap file token; aturan ini bukan parser/penegak seluruh kemungkinan penulisan CSS atau inline style.

### 4.8 Jejak migrasi

12 px → Label 14 px; header anak 18/20 px → Title 20 px; angka ringkasan → Metric 24 px; judul utama → Display 28 px. Dimensi kontrol 40/44 px diganti token sentuh 48 px. Radius panel/nav memakai 32 px. Tiga offset panel lama memakai satu token. Warna status/form/menu/detail membaca token, tanpa mengubah aturan pengiriman atau izin data.

## 5. Komponen dan kontrol

Primitive Button, Input, Textarea, Card, Select, Dialog, Sheet, RadioGroup, dan Progress memakai komponen existing `src/shared/components/ui/`. Adaptasi role berada pada wrapper SPV.

- [SupervisorDialogContent](src/workspaces/fields/supervisor/components/SupervisorDialog.tsx) dan kelas `.supervisor-ui` menjaga tema portal.
- [SupervisorDatePicker](src/workspaces/fields/supervisor/components/SupervisorDatePicker.tsx) menampilkan tanggal DD/MM/YYYY; nilai pertukaran tetap ISO.
- Tombol utama berwarna aksi terakota, teks putih; aksi sekunder outline/netral. Fokus `.supervisor-ui`/`.supervisor-mobile` memiliki outline 2 px dan offset 2 px.
- Minimum area kontrol 48 × 48 px diterapkan pada button, link, input, select dan portal melalui token scoped SPV; lihat 4.5.
- Disabled, loading, pesan validasi, dan status unggah dibaca dari state; warna dilengkapi label/ikon pada banyak komponen. Kesesuaian seluruh layar tetap perlu audit visual.

## 6. Beranda, profil, dan bantuan

[SupervisorHomeContent](src/workspaces/fields/supervisor/features/home/components/SupervisorHomeContent.tsx) memisahkan query Home dan laporan terakhir, sehingga keduanya dapat memuat/gagal sendiri.

Header memuat inisial, sapaan, nama akun, dan tanggal Indonesia berdasarkan Asia/Jakarta. Nama panjang memakai truncate. Source aktif tidak memasang ilustrasi gedung pada header ini, meskipun rencana historis menyebutnya.

Urutan konten: kartu tugas → Ringkasan Laporan → Laporan Terakhir. Ringkasan memiliki tiga metrik **Tepat Waktu / Terlambat / Belum Dikirim**, kumulatif selama penugasan aktif. Angka berasal dari BE; nilai tidak tersedia tampil `—`. Belum dikirim tidak disamakan dengan laporan yang sudah terkirim terlambat. Laporan terakhir menggunakan parameter pusat maksimum tiga laporan, urutan waktu submit terbaru, dan tautan ke Riwayat.

[SupervisorMainMenu](src/workspaces/fields/supervisor/shell/SupervisorMainMenu.tsx) membuka **drawer dari bawah** melalui Avatar shadcn/Base UI dengan fallback ikon `CircleUserRound` Lucide dan badge hijau dekoratif. Tidak memakai foto eksternal atau menyatakan status online. Isi: identitas Supervisor, Profil Saya, Pusat Bantuan dan Keluar dari Akun. Pola mengikuti SM melalui primitive Drawer shared, tanpa impor workspace SM. Drawer tidak menambah fetch; identitas berasal dari sesi aktif.

Profil pada `/account` menampilkan data akun sendiri dan memakai cache/query Home SPV existing untuk penugasan. `/help` memuat panduan harian dan pengeluaran SPV. Navigasi drawer melepas entry history sebelum pindah halaman; Back menutup drawer. Logout memakai mutasi auth existing yang membersihkan sesi/query/draft privat lalu menuju Login. Tidak ada route logout GET atau daftar anggota tambahan.


## 7. Kewajiban, riwayat, dan detail laporan

**Laporan:** [daftar kewajiban](src/workspaces/fields/supervisor/features/reports/components/obligations/SupervisorReportObligationsContent.tsx) hanya memuat tanggal wajib yang belum dibuat, page size 10, tanpa filter pengguna. Ada Segarkan dan pagination server. BE menghapus gabungan laporan terkirim sebelum count/pagination; tanggal yang sudah memiliki SUBMITTED dikeluarkan, baik tepat waktu maupun terlambat.

Kontrak item: `reportId: null`, `action: CREATE_REPORT`, status MISSING/READY serta `requiredReportDate` dari backend untuk kartu terkunci. Kartu aktif memakai Perlu Segera Dibuat, project/area, Batas Waktu dan Buat Laporan. Kartu berikutnya memakai Antrean Berikutnya · Terkunci, Jadwal dan pesan tanggal prasyarat dari server, termasuk pada halaman pagination berikutnya. Counter Laporan Tertunda berada di kanan judul dan memakai `meta.totalItems`; judul header adalah Laporan Harian. Navbar tetap existing. Urutan/tanggal/status/kelayakan berasal dari BE. Laporan terkirim tetap di Riwayat. Filter API legacy LATE tetap diterima untuk kompatibilitas tetapi tidak menghasilkan riwayat pada endpoint kewajiban. Empty state: Semua kewajiban telah dipenuhi; laporan terkirim tersedia di Riwayat. Ini bukan penyaringan sesudah pagination di FE.

**Riwayat:** [SupervisorHistoryContent](src/workspaces/fields/supervisor/features/reports/components/history/SupervisorHistoryContent.tsx) memakai `scope: own`, page size 10, pencarian debounce 300 ms, filter rentang tanggal, dan urutan tanggal laporan default terbaru. Search/filter/page disimpan dalam state React pada layar ini; berbeda dari query URL Keuangan. Mengubah filter/pencarian kembali ke halaman pertama. Kartu memakai strip tanggal, badge Terkirim, project/area, waktu `submittedAt` server dan Detail. Label periode menjadi pemisah 14 px bobot 500 dengan garis dan padding bawah 16 px, tanpa jumlah kelompok. Badge Terlambat tidak tampil pada daftar; nilai `isLate` tetap ada pada data dan detail. Total hasil serta pagination tetap berasal dari server.

**Detail:** [SupervisorReportDetailView](src/workspaces/fields/supervisor/features/reports/components/detail/SupervisorReportDetailView.tsx) menyusun nama project kapital kecil → judul area → tanggal → informasi pengiriman → ringkasan → narasi → galeri → penanggung jawab. Banner keterlambatan tetap tampil bila `isLate`. WORK memakai ringkasan jenis/cuaca/pekerja dan kartu narasi terpisah; NO_WORK hanya jenis/alasan. Header kartu berwarna hangat dengan ikon. Penanggung jawab memakai inisial, nama dan jabatan dari DTO. Tidak ada aksi edit/revisi aktif. Query detail SPV dibatasi `supervisorId` sesi di repository sebelum hidrasi. Header existing dengan Kembali dipertahankan, tanpa profil dan navigasi bawah. Foto dan waktu mengikuti data serta zona project server. Hingga tiga foto tampil seluruhnya; lebih dari tiga memakai dua pratinjau dan tile jumlah foto tersisa, dengan viewer seluruh foto. Ini tidak mengubah batas unggah 15 foto.

## 8. Form laporan dan pemulihan isian

[Editor](src/workspaces/fields/supervisor/features/reports/components/editor/SupervisorDailyReportEditor.tsx) memiliki tepat tiga langkah: **Keterangan → Foto → Konfirmasi**. Project, area, dan tanggal ditampilkan sebagai konteks; tanggal harus sah menurut status area dari BE.

| Jenis | Field dan validasi FE teramati |
| --- | --- |
| WORK | Uraian pekerjaan 3–500 karakter; hambatan wajib; rencana besok minimal 3 karakter; cuaca Cerah/Berawan/Hujan; pekerja bilangan bulat minimal 0. |
| NO_WORK | Alasan minimal 3 karakter; field WORK tidak ikut dikirim sebagai isi pekerjaan. |

Sumber: [schema](src/workspaces/fields/supervisor/features/reports/schemas/report.schema.ts). Lokasi per laporan tidak lagi menjadi field; lokasi project berbeda dan tetap dapat menjadi data konteks.

Langkah Foto mewajibkan **1–15 foto**, input JPG/JPEG/PNG/HEIC/HEIF. HEIC/HEIF sumber lebih dari 5 MiB ditolak awal. Thumbnail menampilkan status per foto dan caption melalui modal foto + textarea + Simpan/Batal. Caption kosong tidak menampilkan placeholder narasi. Berkas disiapkan sebelum lanjut; unggahan jaringan untuk pengiriman dimulai setelah konfirmasi akhir. Lihat [schema foto](src/workspaces/fields/supervisor/features/reports/schemas/photo-queue.schema.ts) dan [picker foto](src/workspaces/fields/supervisor/features/reports/components/editor/PhotoUploadQueue.tsx).

**Pemulihan aktual:** [use-report-draft](src/workspaces/fields/supervisor/features/reports/hooks/use-report-draft.ts) dan [session helper](src/workspaces/fields/supervisor/features/reports/lib/supervisor-report-session.ts) menyimpan nilai, langkah, metadata foto, serta upload session di `sessionStorage`, terikat user + area + tanggal. Ini penyimpanan sementara per tab, bukan laporan draft di server.

File lokal yang belum terunggah tidak dapat dipulihkan sesudah reload dan harus dipilih ulang. Metadata berkas yang sudah terunggah dapat dipakai bila session masih valid. Session kedaluwarsa mengembalikan kebutuhan pemilihan foto; isian teks tetap dipulihkan. Storage gagal memunculkan peringatan. Draft selesai dibersihkan setelah sukses atau pembatalan unggahan yang terkonfirmasi.

## 9. Unggah, simpan, sukses, dan navigasi keluar

Urutan aktual: review langkah 3 → satu dialog keputusan → unggah → simpan → sukses. Membatalkan dialog akhir tetap di review dan belum mengunggah. Tidak ada drawer konfirmasi kedua.

[SubmissionScreen](src/workspaces/fields/supervisor/features/reports/components/editor/SubmissionScreen.tsx) memakai layar penuh tema terang SPV dengan state `uploading`, `saving`, `failed`, atau `unknown`. Visual folder laporan berasal dari `/animations/spv-report-upload.json`, dimuat dinamis dengan fallback ikon statis. Persentase, jumlah foto siap, dan ukuran bila diketahui berasal dari antrean transfer; bukan persentase transaksi database. Foto selesai diunggah belum berarti laporan berhasil disimpan.

Layar meminta pengguna tetap membuka aplikasi dan menjaga koneksi/layar. Klaim layar dijaga menyala hanya muncul jika wake lock benar-benar diperoleh. Reduced motion atau player gagal tidak menghambat proses.

| Aksi/kondisi | Perilaku implementasi |
| --- | --- |
| Back pada caption/sheet atau konfirmasi akhir | Tutup lapisan teratas terlebih dahulu. |
| Back saat unggah | Buka dialog batal unggah; Tetap di sini hanya menutup dialog dan unggah berjalan. |
| Batalkan unggah | Abort lokal, tunggu proses aktif, batalkan session server, bersihkan draft, lalu keluar jika berhasil. Kegagalan cleanup tetap diberitahukan. |
| Back saat saving/unknown | Informasi menunggu hasil; tidak membatalkan simpan. |
| Respons submit tidak pasti | Periksa laporan milik akun pada area/tanggal yang sama; blok retry sampai hasil pemeriksaan memungkinkan. |
| Sukses | Bersihkan draft, tampilkan sukses, lalu lepas history guard dan replace ke daftar laporan. |

[Exit protection](src/workspaces/fields/supervisor/features/reports/hooks/use-report-exit-protection.ts) memasang peringatan `beforeunload` saat ada isian/foto. Pada navigasi biasa saat tidak sedang mengirim, source melepaskan guard dan menavigasi; jangan mengklaim seluruh aksi Back membuka dialog form kotor yang sama dengan Keuangan.

[ReportSuccessOverlay shared](src/shared/components/reports/ReportSuccessOverlay.tsx) memakai latar `#161719`, lingkaran hijau `#16A34A`, centang, teks Laporan Terkirim, dan waktu server. Ada tombol Kembali ke Daftar Laporan serta auto-close **2.800 ms**. Ini berbeda dari overlay sukses SM yang tidak auto-close. Success hanya muncul setelah penyimpanan terkonfirmasi atau ditemukan lewat pemeriksaan hasil.

## 10. Keuangan dan bukti pengeluaran

[SupervisorFinancePage](src/workspaces/fields/supervisor/features/finance/components/SupervisorFinancePage.tsx) memuat konteks aktif dan konteks historis milik akun. Saat memilih konteks lama, informasi menjelaskan bahwa pencatatan baru tetap memakai penugasan aktif. Tanpa penugasan aktif, riwayat tetap dapat dibaca dan CTA pencatatan tidak tampil.

[State URL](src/workspaces/fields/supervisor/features/finance/hooks/use-expense-navigation.ts): **`area`, `week`, `page`**. `week` dinormalisasi ke Senin; pergantian area/minggu mereset page ke 1. Jangan menyalin nama parameter Keuangan SM (`areaId`, `weekStart`, dll.) ke SPV.

Urutan layar: kartu konteks, selector bila ada beberapa konteks, ringkasan dengan pemilih periode, Catat Pengeluaran, lalu Riwayat Pengeluaran. Summary dan history memiliki query/loading terpisah; pagination list tidak mengganti summary. Diagram adalah donat dengan jumlah transaksi server di tengah, kategori bernominal positif pada legenda dan ringkasan kategori nol. Pemilih minggu memakai drawer bawah, filter bulan dan pagination 12 periode. Endpoint periode mengagregasi maksimal 12 minggu per halaman dalam satu query total, dibatasi akun/project/area; tidak mengambil seluruh transaksi dan tidak melakukan request per minggu. Minggu dikategorikan berdasarkan tanggal Seninnya. Ada tombol Kembali ke Minggu Ini.

Daftar pengeluaran berupa baris kategori/ikon, nominal, tanggal dan chevron menuju detail. Detail memuat project/area, kategori, nominal, status tersimpan, tanggal pengeluaran, waktu pencatatan, keterangan, penanggung jawab dan bukti. Tanggal pengeluaran dipisahkan dari waktu `createdAt` agar tidak membentuk waktu transaksi fiktif. Metadata nama/ukuran/waktu unggah berasal dari endpoint detail setelah pemeriksaan pemilik. Viewer bukti memakai tema gelap, konteks transaksi dan hanya foto dari transaksi yang dibuka. Halaman detail tidak memasang profil header atau navigasi bawah.

**Form baru:** [ExpenseFormCard](src/workspaces/fields/supervisor/features/finance/components/ExpenseFormCard.tsx), satu halaman tanpa stepper. Konteks project/area dari server; field kategori, tanggal, nominal, keterangan, dan **1–10 bukti JPG/PNG**. Batas format bukti berbeda dari foto laporan HEIC. Tanggal tidak sebelum awal penugasan dan tidak melewati hari ini/akhir penugasan. Input rupiah memakai separator tampilan, sedangkan nilai form/API mengikuti representasi nominal yang divalidasi.

Tinjau & Simpan membuka [dialog review/submission](src/workspaces/fields/supervisor/features/finance/components/ExpenseSubmissionDialog.tsx). State review → uploading → saving → success/failed; hasil tidak pasti memiliki pesan/retry memakai identitas catatan yang sama. Dialog tidak ditutup selama unggah/simpan. Sukses menunggu server, lalu setelah **1.400 ms** membuka riwayat pada area dan minggu transaksi. Back form kotor memakai penjaga keluar Keuangan sendiri.

Unggah bukti Keuangan memakai helper batch laporan SPV/SM, maksimum dua foto bersamaan. Urutan tetap stabil dan worker aktif ditunggu sebelum membuka retry; hanya foto belum selesai yang diunggah ulang. Progres menjumlahkan kemajuan tiap foto. Commit memakai insert massal relasi bukti, batas transaksi 20 detik dan response read setelah commit. Request create FE dibatasi 45 detik. Lihat [perbaikan timeout dan batch](docs/PERBAIKAN-TIMEOUT-SIMPAN-DAN-BATCH-KEUANGAN-SPV-2026-12-15.md).

**Ekspor:** komposisi layar Keuangan SPV yang diperiksa tidak merender tombol ekspor. [API helper](src/workspaces/fields/supervisor/features/finance/api/expense.api.ts) memiliki `exportCsv`, tetapi itu tidak membuktikan fitur ekspor tersedia di UI SPV. Konflik README/spesifikasi dicatat pada bagian 15; dokumen ini tidak mengubah hak akses atau menjanjikan tombol baru.

## 11. Project, Drawing, dan Comms

[Daftar Project](src/workspaces/fields/supervisor/features/projects/components/SupervisorProjectContent.tsx) memakai header Project, kartu, status project, dan pagination page size 10. Tidak ada input pencarian pada daftar ini. Data mengikuti surface SPV dari BE, bukan daftar semua project Office.

[Detail project](src/workspaces/fields/supervisor/features/projects/components/SupervisorProjectDetailContent.tsx) membaca project, area, jumlah drawing dan lampiran comms. Akses Comms menggunakan helper role shared; SPV termasuk role baca, bukan mutasi.

[Drawing](src/workspaces/fields/supervisor/features/projects/components/SupervisorDrawingList.tsx) menampilkan nama project, jumlah hasil, input Cari nama file, kartu file, dan preview; request memakai status arsip ACTIVE. Comms memakai [SupervisorCommsList](src/workspaces/fields/supervisor/features/projects/components/SupervisorCommsList.tsx). Input/search/tab dipisahkan dari hasil yang memuat. File gambar memakai preview SPV; non-gambar mengikuti preview dokumen existing. Tidak memberi SPV aksi pengelolaan Owner/Admin.

## 12. State data, media, dan autentikasi

Pagination SPV dipakai pada Laporan Harian, Riwayat Laporan, Project, Riwayat Pengeluaran dan daftar periode dalam drawer Keuangan. Semua memakai wrapper SPV: tampil hanya bila `totalItems > pageSize` dan `totalPages > 1`, tanpa ringkasan jumlah, kontrol rata tengah. Tidak mengubah pagination SM/Office.

Refresh dengan cache memakai status pembaca layar tanpa menambah tinggi konten; error pembaruan tetap terlihat sebagai notice di atas konten, tanpa mendorong kartu. Skeleton hanya menggantikan bagian data saat pemuatan awal. Header, judul, pencarian/filter dan kontrol periode yang sudah tersedia tetap tampil. Skeleton dibedakan untuk daftar kewajiban, kartu riwayat, project/file, detail laporan, ringkasan donat, transaksi, periode, form/detail pengeluaran, serta penugasan profil. Bantuan statis tidak menggunakan skeleton daftar.

### Loading dan pergantian filter

[SupervisorAsyncStateView](src/workspaces/fields/supervisor/components/SupervisorAsyncStateView.tsx) membungkus shared `CachedAsyncStateView` di atas `AsyncStateView`; [SupervisorContentSkeleton](src/workspaces/fields/supervisor/components/SupervisorContentSkeleton.tsx) menyediakan bentuk Home, summary, recent, daftar, form, detail, file, finance, dan project.

- Initial loading memakai bentuk konten sesuai route. Auth preview bersifat dekoratif sampai sesi diizinkan.
- Refetch query yang sama dapat mempertahankan konten dengan notice. Error sementara memberi retry; error akses/record hilang tidak menyamarkan data sebagai kosong atau mempertahankan record terlarang.
- Placeholder hanya berlaku pada perubahan key yang diizinkan hook. Project/area/minggu/surface tetap menjadi batas; tidak ada placeholder global lintas scope.
- Hasil sementara memakai `inert` dan status pembaruan; filter di luar hasil tetap tersedia. Empty baru diputuskan untuk hasil aktual.

Acuan keputusan/bukti historis: [loading SPV](docs/REVISI-LOADING-SPV-2026-12-14.md) dan [filter Fields](docs/PERBAIKAN-FILTER-SM-SPV-2026-12-14.md). Catatan loading sebelum perbaikan filter tidak boleh dibaca sebagai gap yang masih otomatis berlaku.

### Media

[SupervisorPhotoViewer](src/workspaces/fields/supervisor/components/SupervisorPhotoViewer.tsx) memiliki dialog bertema SPV, posisi foto, caption, tombol tutup/sebelumnya/berikutnya, serta keyboard panah. Navigasi berputar dalam array foto yang diberikan. Source viewer ini tidak memasang kontrol zoom/pinch/swipe; jangan mengasumsikan fitur viewer SM berlaku di SPV. Foto server memakai jalur content terautentikasi; file lokal dapat memakai preview URL sementara.

### Sesi dan splash

Pemeriksaan sesi global berbeda dari intro setelah login dan dari layar unggah. [FieldsEntryLayer](src/shared/components/auth/fields-entry/FieldsEntryLayer.tsx) memasang splash shared untuk SM/SPV, tanpa ketergantungan SPV ke workspace SM.

Setelah login manual SPV berhasil, konstruksi putih di atas hitam + brand login menggunakan `/animations/fields-construction.json`. Durasi keputusan: animasi 3 detik, hold 600 ms, fade 200 ms, menunggu kesiapan Home/laporan terakhir sampai deadline 8 detik. Kesiapan diamati dari cache, bukan fetch baru oleh splash. Reload, sesi aktif, login gagal, Office, atau navigasi biasa tidak memutar intro. Reduced motion melewati player/jeda; asset gagal memakai brand statis. Lihat [spesifikasi splash shared](docs/SPLASH-FIELDS-SM-SPV-2026-12-14.md) dan [source splash](src/shared/components/auth/fields-entry/FieldsEntrySplash.tsx).

Penanda splash terikat akun/role/generasi login. Auth terminal/logout/pergantian akun membersihkan state privat melalui lifecycle auth; draft tidak boleh dipulihkan lintas akun. Token auth bukan bagian draft `sessionStorage`.

## 13. Responsivitas, aksesibilitas, dan gerak

Implementasi memakai `min-w-0`, pembungkusan teks, batas lebar modal, safe area, serta scroll dialog untuk konten panjang. Ada `aria-label`, `aria-current`, live status, progressbar, fokus terlihat, dan reduced motion pada komponen utama. Ini bukti adanya mekanisme pada source, bukan sertifikasi aksesibilitas semua layar.

Standar SPV memakai lantai teks 14 px dan minimum area sentuh 48 × 48 px. Pemeriksaan computed size browser mencakup layar utama dan portal pada viewport yang diuji; perangkat fisik dan pembesaran teks sistem tetap perlu UAT.

Motion dipakai untuk pergantian state, sukses laporan, dialog pengeluaran, dan splash. CSS `.supervisor-ui`/`.supervisor-mobile` mematikan animasi/transisi pada reduced motion; player unggah juga memiliki fallback statis. Overlay sukses SPV tetap mempunyai auto-close 2.800 ms dalam mode reduced motion; mengurangi gerak tidak berarti meniadakan timer ini.

## 14. Target desain yang sudah disepakati

Standar pada bagian 4 telah diterapkan. Keputusan aktif: tema cokelat SPV, judul Plus Jakarta Sans, isi/kontrol/angka Inter, lantai 14 px, kontrol 48 px, radius 12/16/32 px, satu overlap panel dan token status terpusat. Overlay sukses SPV tetap gelap; SM tetap memakai overlay sendiri.

Daftar Laporan khusus kewajiban yang belum dibuat. Riwayat menyimpan seluruh laporan terkirim milik akun. Satu area aktif, tanggal tertua, batas 1–15 foto laporan dan 1–10 bukti biaya, scope query, pemulihan form, guard navigasi dan alur tiga langkah tetap berlaku.

## 15. Perbedaan dan pekerjaan terbuka

| Area | Status |
| --- | --- |
| Ekspor biaya SPV | Di luar perubahan ini. Helper ada, UI tidak merender tombol; dokumentasi lama tetap perlu diselaraskan dengan kebijakan role. |
| Referensi historis | Empat tab, route lama, lokasi laporan, kuota 10 foto dan daftar campuran bukan acuan aktif. Gunakan dokumen ini dan addendum kontrak terbaru. |
| Lint/token | Pagar TSX diterapkan. Review CSS dan penggunaan struktur/layout tetap diperlukan; jangan mengklaim seluruh variasi CSS arbitrer tertutup otomatis. |
| Font global | Bobot global tetap dipertahankan untuk SM/Office; tidak mengoptimasi font lintas role dalam pekerjaan SPV. |
| Kalender sempit | Grid 48 px menggulir lokal; uji kenyamanan pada perangkat lapangan dan pembesaran teks. |
| Media dan jaringan | Bytes Drive, HEIC nyata, kehilangan koneksi/perangkat terkunci dan wake lock fisik memerlukan UAT tersendiri. |
| Viewer | Zoom/swipe tambahan dan redesign tata letak bukan bagian perubahan ini. |

## 16. Panduan pemeliharaan dan batas verifikasi

Untuk perubahan berikutnya, mulai dari route aktif → komponen → hook/schema → CSS/komponen shared → kontrak BE. Perbarui bagian terkait pada dokumen ini dan spesifikasi aktif jika perilaku berubah. Bedakan laporan harian SPV, laporan SM yang membaca data SPV, dan fitur shared; ketiganya bukan satu layar yang sama.

Verifikasi perubahan dilakukan melalui unit test FE/BE, typecheck FE/BE/scripts, lint terkait, build produksi, dan browser Chrome headless dengan PostgreSQL dummy lokal. Tidak menjalankan instalasi package, migrasi database aplikasi, commit, push atau deploy.

Uji E2E memakai login/cookie/CSRF, endpoint BE dan PostgreSQL sungguhan pada database disposable. Foto untuk pengiriman disiapkan sebagai metadata READY dummy; ini menguji finalisasi laporan dan perpindahan daftar ke Riwayat, **bukan unggah byte ke Google Drive**. Database dummy dibersihkan setelah pengujian. Hasil browser dan computed style bukan sertifikasi perangkat fisik atau semua skenario aksesibilitas.

Laporan rinci: [Penyelarasan desain dan kewajiban SPV](docs/PENYELARASAN-DESAIN-DAN-KEWAJIBAN-SPV-2026-12-15.md). Harness: `tests/browser/spv-design-e2e.mjs`, `tests/browser/spv-empty-list-check.mjs`; BE: `scripts/verify-spv-design-e2e.ts`. Artefak workspace berada di `../output/spv-design-e2e/`.

UAT lanjutan: pembesaran teks, keterbacaan di luar ruangan, keyboard/fokus, semua state query gagal/403/404, koneksi putus, reload form, HEIC, batas foto, Back tiap fase dan perangkat terkunci. Keberhasilan skenario tersebut tidak disimpulkan hanya dari build atau snapshot visual.

Revisi terbaru: [Drawer akun, Laporan Harian dan Riwayat](docs/REVISI-AKUN-LAPORAN-RIWAYAT-SPV-2026-12-15.md). Acuan screenshot dan hasil privasi/query ada pada laporan tersebut.

Pemuatan CSS halaman: `report-lists.css`, `account.css` dan `report-detail.css` diimpor langsung dari layout SPV, mengikuti pola SM; bukan melalui `@import` global. Lihat [pemeriksaan development, refresh dan hot reload](docs/PERBAIKAN-PEMUATAN-CSS-SPV-2026-12-15.md). Token/fondasi untuk preview autentikasi tetap pada jalur global.

Revisi lanjutan: [hierarki riwayat, detail laporan dan batas navigasi](docs/REVISI-DETAIL-DAN-HIERARKI-RIWAYAT-SPV-2026-12-15.md).

Bukti pengeluaran baru memakai nama sederhana `Bukti-Pengeluaran-YYYY-MM-DD-01.jpg` (tanggal transaksi dan urutan 01-10; ekstensi mengikuti format file). Nama di daftar persiapan dan metadata permintaan unggah memakai helper yang sama, tanpa mengganti objek File atau mengganggu retry. Normalisasi JPEG server menyesuaikan ekstensi akhir; file lama tidak diubah. Lihat [revisi Keuangan, pagination dan loading](docs/REVISI-KEUANGAN-PAGINATION-LOADING-SPV-2026-12-15.md).

Animasi unggah/simpan Keuangan memakai aset Lottie lokal `/animations/spv-finance-upload.json`, salinan file pengguna `Laporan_Keuangan_v1.json` (500x500, 30 fps, loop 6 detik, tanpa gambar eksternal). Player dimuat dinamis hanya pada fase sibuk dan dihancurkan saat komponen dilepas. Player Keuangan tetap memutar animasi ketika preferensi reduced motion aktif. Ikon buku statis hanya dipakai selama pemuatan atau jika aset gagal dimuat. Progress dan status sukses tetap mengikuti transfer/hasil server, bukan frame animasi.


Revisi keterbacaan Home/akun/detail pengeluaran: kartu Tepat Waktu, Terlambat dan Belum Dikirim mempunyai tinggi sejajar, angka di atas label, dan latar semantik. Konteks ringkasan langsung memakai nama area/project. Tautan Laporan Terakhir bertuliskan Lihat semua dengan chevron, dan setiap baris laporan memiliki chevron. Drawer akun hanya menampilkan nama dan satu jabatan; username tetap tersedia pada profil. Field Peran di profil dihapus dari tampilan, tanpa mengubah role otorisasi. Filter riwayat merender Terbaru/Terlama secara eksplisit agar nilai internal desc/asc tidak bocor ke label. Detail pengeluaran menandai Project dan Area dengan label terpisah; ikon kategori kembali bundar 64 px dengan ikon 28 px dan tidak mewarisi gaya badge sukses. Detail bukti hanya menampilkan waktu unggah, tanpa ukuran file. Semua tombol viewer gelap memakai foreground/background/border yang kontras, termasuk navigasi dan retry. Skeleton ringkasan Home dan konteks detail ikut disesuaikan. Verifikasi browser fixture 360/430 px, typecheck, lint dan build lulus; tidak ada perubahan query/schema. Artefak: `../output/spv-polish-2026-12-16/`.
