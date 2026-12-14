# Design MD — ArchiStudio Site Manager

Status: dokumentasi implementasi FE saat ini, berdasarkan pembacaan kode pada **13 Desember 2026**. Cakupan: workspace `SITE_MANAGER`, route terkait, dan komponen bersama yang dipakai langsung oleh workspace ini.

Dokumen ini merekam desain yang sudah diimplementasikan. Nilai CSS, susunan layar, dan perilaku diturunkan dari kode; rekomendasi dan keterbatasan dipisahkan pada bagian 14. Redesign Beranda yang dibatalkan tidak menjadi bagian dari sistem ini. Tidak ada perubahan UI atau logika aplikasi dalam penyusunan dokumen ini.

## Daftar isi

1. [Identitas dan sumber acuan](#1-identitas-dan-sumber-acuan)
2. [Peta route dan navigasi](#2-peta-route-dan-navigasi)
3. [Shell, header, dan komposisi layar](#3-shell-header-dan-komposisi-layar)
4. [Fondasi visual](#4-fondasi-visual)
5. [Komponen dan kontrol](#5-komponen-dan-kontrol)
6. [Beranda, akun, profil, dan bantuan](#6-beranda-akun-profil-dan-bantuan)
7. [Kewajiban, riwayat, dan detail laporan SM](#7-kewajiban-riwayat-dan-detail-laporan-sm)
8. [Form laporan dan siklus pengiriman](#8-form-laporan-dan-siklus-pengiriman)
9. [Laporan Supervisor](#9-laporan-supervisor)
10. [Keuangan](#10-keuangan)
11. [Project, Drawing, dan Comms](#11-project-drawing-dan-comms)
12. [State data, media, dan autentikasi](#12-state-data-media-dan-autentikasi)
13. [Responsivitas, aksesibilitas, dan gerak](#13-responsivitas-aksesibilitas-dan-gerak)
14. [Perbedaan dan pekerjaan desain yang masih terbuka](#14-perbedaan-dan-pekerjaan-desain-yang-masih-terbuka)
15. [Panduan melanjutkan desain dan batas verifikasi](#15-panduan-melanjutkan-desain-dan-batas-verifikasi)
16. [Inventaris token CSS aktual](#16-inventaris-token-css-aktual)
17. [Standar visual target yang disepakati](#17-standar-visual-target-yang-disepakati)
18. [Loading SM yang konsisten](#18-loading-sm-yang-konsisten--14-desember-2026)
19. [Splash setelah login manual SM](#19-splash-setelah-login-manual-sm--14-desember-2026)

## 1. Identitas dan sumber acuan

**Pengguna:** Site Manager konstruksi. Pekerjaan utamanya memeriksa wilayah kelolaan, memenuhi kewajiban laporan mingguan, mengirim laporan mendesak, membaca laporan Supervisor, memantau pengeluaran, dan membuka dokumen project.

**Karakter visual yang teramati:** aplikasi operasional dengan kerangka ponsel, header cokelat gelap, kartu putih, latar slate atau putih hangat, aksen indigo/ungu, serta warna semantik dan warna kategori. Belum ada satu palet tunggal yang digunakan konsisten pada semua halaman.

**Stack pada manifest:** Next.js 16.4.6 App Router, React 19.3.0, Tailwind CSS 4, komponen shadcn berbasis Base UI, Lucide, TanStack Query, Axios, Zustand, React Hook Form, Zod, Motion, dan Sonner. Versi bertanda rentang pada manifest bukan bukti versi paket yang terpasang. Sumber: [package.json](package.json).

Urutan acuan untuk membaca kondisi sekarang:

1. Entry route dan pemanggilan komponen menentukan layar yang aktif.
2. Markup, class, CSS, hook, dan schema menentukan tampilan serta perilakunya.
3. Komponen bersama dan provider menentukan fallback, portal, sesi, dan media.
4. Dokumen/prototipe lama menjadi konteks historis ketika berbeda dari kode.

[design.md lama](../design.md) merekam prototipe ochre/charcoal, Archivo/Public Sans, dan enam navigasi bawah. [Draft rancangan SM](../docs/design/site-manager-design.md) masih menyebut arah biru tosca dan usulan splash Lottie. Keduanya berbeda dari FE sekarang. Dokumen ini tidak menimpa atau mengesahkan ulang rancangan lama tersebut.

Implementasi utama berada di `src/workspaces/fields/site-manager/`, sedangkan route berada di `src/app/(fields)/fields/site-manager/`. Terdapat 15 entry `page.tsx`, termasuk dua redirect, dan sembilan stylesheet workspace pada snapshot pembacaan ini.

## 2. Peta route dan navigasi

Semua route berikut memakai awalan `/fields/site-manager`. Shell dibungkus `AuthBootstrap` dengan scope `site-manager` pada [layout route][layout].

| Sufiks route | Komponen/hasil | Header | Navigasi bawah |
| --- | --- | --- | --- |
| `/` | Redirect ke `/home` | — | — |
| `/home` | `SiteManagerHomeContent` | Header Beranda dari shell | Ya |
| `/reports` | `ManagerReportHub`, tab Kewajiban/Riwayat | Header Laporan Area dari shell | Ya |
| `/reports/new` | `SiteManagerReportForm` | Header milik form | Tidak |
| `/reports/[reportId]` | `SiteManagerReportDetail` | Header milik detail | Tidak |
| `/history` | Redirect ke `/reports?tab=history` | — | — |
| `/supervisor-reports` | `SupervisorReportList` | Header milik daftar SPV | Ya |
| `/supervisor-reports/[reportId]` | `SiteManagerSupervisorReportDetail` | Header milik detail SPV | Tidak |
| `/finance` | `SiteManagerFinancePage` → `ManagerFinanceContent` | Header milik keuangan | Ya |
| `/projects` | `SiteManagerProjectList` | Header dari shell | Tidak |
| `/projects/[projectId]` | `SiteManagerProjectDetailContent` | Header dari shell | Tidak |
| `/projects/[projectId]/drawings` | `ManagerProjectFiles`, kind `drawings` | Header Drawing dari shell | Tidak |
| `/projects/[projectId]/comms` | `ManagerProjectFiles`, kind `comms` | Header Comms dari shell | Tidak |
| `/account` | `ManagerAccount` | Judul terpusat + Kembali | Tidak |
| `/help` | `ManagerHelp` | Judul terpusat + Kembali | Tidak |

Sumber pemilihan header dan visibilitas navigasi: [SiteManagerAppShell][shell]. Redirect riwayat mempertahankan `projectId`, `page`, dan `type` yang lolos pemeriksaan pada [route history][history-route].

### Navigasi utama

[Bottom navigation][bottom-nav] memiliki **empat** tujuan tetap: Beranda, Laporan, Laporan SPV, Keuangan. Setiap tujuan memakai ikon Lucide dan label. Status aktif ditandai teks indigo, bidang indigo muda di belakang ikon, dan `aria-current="page"`.

Di Beranda terdapat enam pintasan: Laporan Rutin, Laporan Mendesak, Riwayat Laporan, Laporan SPV, Keuangan, Project & Area. Riwayat menuju tab riwayat di `/reports`, bukan halaman daftar terpisah. Profil, Bantuan, dan Logout diakses melalui drawer Akun.

### State navigasi

| Layar | State di URL | State lokal |
| --- | --- | --- |
| Laporan SM | `tab`, `projectId`, `type`, `page` | State internal kontrol |
| Form SM | `type`, `areaId`, `weekStart` saat masuk | Isian, foto, dialog, status submit; draft pada `sessionStorage` |
| Laporan SPV | `areaId`, `reportDate`, `page` | Dialog tanggal dan nilai sebelum diterapkan |
| Keuangan | `projectId`, `weekStart`, `detailAreaId`, `areaId`, `category`, `sortBy`, `page`, `tab` | Ekspor, transaksi/foto aktif, zoom dan kategori chart terpilih |
| Project | Tidak menyimpan pagination di URL | Halaman pagination |
| Drawing/Comms | Identitas project pada path | Pencarian dan arah Comms In/Out |
| Bantuan | Tidak ada state FAQ di URL | Item accordion terbuka |

Perubahan filter/tab pada hub laporan, SPV, dan keuangan menghapus `page` sebelum menerapkan nilai baru. Navigasi halaman memakai metadata API. Detail SM kembali ke riwayat tanpa memulihkan filter; detail SPV kembali ke daftar SPV tanpa memulihkan filter.

## 3. Shell, header, dan komposisi layar

### Kanvas dan ukuran

- Shell satu kolom, `w-full max-w-md` atau **28rem/448px** pada ukuran root default, terpusat dengan `mx-auto`, tinggi minimum `100dvh`.
- Area di luar shell memakai `bg-slate-200`. Desktop tetap menampilkan kolom berukuran ponsel; tidak ada dashboard desktop melebar.
- Main normal memakai gutter horizontal 20px. Detail laporan SM, daftar/detail SPV, dan keuangan mengambil main tanpa padding, lalu memberi padding di konten masing-masing.
- Header berada dalam aliran scroll, bukan sticky. Navigasi bawah fixed, lebar mengikuti maksimum shell, `z-30`.
- Halaman dengan navigasi bawah menyisakan padding bawah `6rem + safe-area-inset-bottom`; halaman lain `1.5rem + safe-area-inset-bottom`.
- Beranda memakai main `margin-top: -40px`, sedangkan hub laporan `-64px`, untuk komposisi konten yang masuk ke bagian bawah header.

### Keluarga header

| Varian | Struktur dan ukuran aktual |
| --- | --- |
| Beranda | Baris `ArchiStudio · Site Manager` + Akun; avatar inisial 56px; sapaan nama pertama; label Site Manager; padding atas safe area + 24px, horizontal 20px, bawah 68px; radius bawah 32px |
| Halaman umum | Cokelat yang sama; judul 24px/800; subtitle opsional; radius bawah 8px; padding bawah dasar 28px |
| Hub laporan | Header Laporan Area, subtitle; padding bawah menjadi 88px melalui selector `:has(.manager-report-hub)` untuk memberi tempat tabs |
| Profil/Bantuan | Grid `1fr auto 1fr`; Kembali di kiri, judul 19px di tengah; Kembali memakai `router.replace('/fields/site-manager/home')` |
| Form | Header sendiri, rata tengah; judul 17px/800 + periode/tanggal 12px; tidak memakai avatar, akun, atau navigasi bawah |
| Detail SM | Baris Kembali dan Unduh PDF; judul nama area; jenis laporan dan subtitle; konten kartu di bawah |
| SPV | Daftar menyertakan filter pada footer header; detail menyertakan Kembali dan konteks project/area |
| Keuangan | Judul 24px + Ekspor Excel; detail area memakai judul fokus 20px + Kembali |

Brand dan tombol Akun hanya dirender ketika `home=true`. Header umum tidak mengulang baris brand/Akun. Sumber: [ManagerHeader][header], [home-account.css][home-css], [reports.css][reports-css], [report-form.css][form-css].

## 4. Fondasi visual

### Palet dan semantik

| Peran | Token/nilai aktual | Pemakaian |
| --- | --- | --- |
| Header utama | `--sm-header-start: #2c2219`, `--sm-header-end: #251c15` | Gradient 125° pada keluarga header; warna awal juga dipakai CTA laporan |
| Teks header sekunder | `--sm-header-text: #e5d9cb` | Brand, subtitle, informasi pendukung |
| Teks utama | `--sm-ink: #0f172a` | Isi, judul, identitas |
| Teks sekunder/muted | `--sm-secondary: #475569`, `--sm-muted: #64748b` | Label, metadata, penjelasan |
| Permukaan | `--sm-paper: #ffffff`, `--sm-canvas: #f8fafc` | Kartu dan kanvas dasar |
| Kanvas laporan | `--sm-report-canvas: #faf8f5` | Hub/detail laporan, SPV, keuangan melalui `:has(...)` |
| Garis | `--sm-rule: #dfe6f0`, `--sm-report-rule: #e4dfd9` | Pemisah dan border pada dua keluarga permukaan |
| Aksen workspace | `--sm-accent: #4935ee`, soft `#eef0ff` | Akun/profil, tautan, filter dan tab keuangan |
| Primary dasar | `--primary: #4338ca`, hover `#3730a3` | Button default dan kontrol yang tidak dioverride halaman |
| Sukses | `--sm-green: #047857`, bg `#ecfdf5` | Terkirim/tepat waktu dan status positif |
| Peringatan | `--sm-warning-ink: #92400e`, bg `#fffbeb` | Supervisor belum ditugaskan dan peringatan Beranda |
| Keterlambatan laporan | `--sm-report-late: #b32626`, bg `#fce4e4` | Status terlambat dan CTA Buat Susulan |
| Destruktif akun | `--sm-danger: #be123c`, bg `#fff1f2` | Logout dan variasi bahaya akun |

Ada dua lapis token: variabel semantik komponen (`--primary`, `--card`, `--ring`, dan lain-lain) pada `.site-manager-shell`/`.site-manager-portal`, serta variabel `--sm-*` pada `:root`. Beberapa aturan dasar masih memakai warna literal. Tidak ada `tokens.css` runtime tunggal untuk seluruh SM; inventaris lengkap `--sm-*` ada pada bagian 16.

Warna pintasan Beranda merupakan bagian implementasi sekarang: biru untuk rutin, oranye untuk mendesak, teal untuk riwayat, amber untuk SPV, hijau untuk keuangan, indigo untuk project. Warna ini mengelompokkan menu; tidak menyatakan status data. Warna kategori grafik keuangan juga memiliki arti berbeda dari status laporan.

### Tipografi

Workspace dan portal SM memakai **Inter**, fallback `ui-sans-serif, system-ui, sans-serif`. Judul mewarisi font workspace. Root aplikasi juga memuat Plus Jakarta Sans dan JetBrains Mono; keduanya bukan font utama workspace SM.

| Peran | Ukuran yang ditemukan |
| --- | --- |
| Body shell | 15px, line-height 1.5 |
| Judul halaman | Umumnya 24px/800; sapaan Beranda 22px/800; keuangan 22px; header form 17px |
| Angka area Beranda | 23px/800 |
| Total nominal keuangan | 30px/800 |
| Judul bagian/kartu | Umumnya 16–20px, weight 700/800; finance juga memakai 750 |
| Teks isi | 14–16px; isi detail SM 15px/1.8, narasi detail SPV 16px/1.75 |
| Metadata | 12–14px; beberapa label khusus 10–11px |

CSS memakai weight 400, 500, 600, 650, 700, 750, dan 800 pada bagian berbeda. Konfigurasi Inter pada [root layout][root-layout] hanya meminta 400/500/600; kesesuaian bobot visual yang dihasilkan browser belum diperiksa. `tabular-nums` dipakai pada beberapa daftar/detail, belum menjadi aturan universal untuk semua nominal dan angka.

### Jarak, bentuk, dan kedalaman

- Jarak yang berulang: 4, 8, 12, 16, 18, 20, 24, 28, dan 32px. Belum tersedia skala spacing khusus SM yang seluruhnya berupa token.
- Kartu umumnya radius 16px, border 1px, padding 16–20px. Kartu project memakai padding 16px; beberapa daftar/detail memakai 18px.
- Kontrol dasar radius 12px; tombol laporan, filter, dan pagination sering 10px; badge 8px atau pill. Drawer radius atas 24px.
- Shadow dasar workspace `0 1px 3px rgb(15 23 42 / 0.04)`; kartu bertema memakai `--sm-shadow`; ringkasan area dan profil memakai shadow lebih kuat.
- Ikon konten umumnya 16–24px. Ikon pintasan berada dalam bidang 48px; avatar Beranda 56px, profil 96px. Lucide adalah library ikon utama.

Sumber: [site-manager-ui.css][workspace-css], [home-account.css][home-css], [profile-help.css][profile-css], [finance.css][finance-css].

## 5. Komponen dan kontrol

Komponen dasar berada di `src/shared/components/ui/`. Halaman menggunakan `Card`, `Badge`, `Button`, `Tabs`, `Select`, `Input`, `Textarea`, `Dialog`, `Drawer`, `Accordion`, `Skeleton`, dan `Progress`. Selector `data-slot` dipakai stylesheet workspace untuk memberi varian visual.

| Komponen | Perilaku/pola aktual |
| --- | --- |
| Button | Varian default, outline, secondary, ghost, destructive, link; tinggi minimum workspace umumnya 44px, beberapa tindakan 48/52px |
| Link yang tampak seperti tombol | Menggunakan `Button render={<Link .../>}` atau `buttonVariants`; navigasi tetap berupa tautan |
| Card | Isi ringkas, heading dan metadata; beberapa kartu sepenuhnya clickable, sebagian memiliki CTA tersendiri |
| Badge | Teks status atau kategori; beberapa menyertakan ikon atau titik; tidak semua badge menggunakan bentuk yang sama |
| Tabs laporan | Dua kolom; tab aktif putih di atas bidang header cokelat/transparan |
| Tabs keuangan | Dua kolom; tab aktif ungu, label putih |
| Select | Wrapper `ManagerSelect` menerapkan `.site-manager-portal` pada popup agar token workspace tersedia di portal |
| Dialog | Wrapper `ManagerDialog` menambahkan dukungan Back; konten menggunakan portal SM, border slate, radius 24px |
| Drawer | Base UI, modal, swipe ke bawah; dipakai akun dan cakupan keuangan; tinggi dibatasi dan isi dapat digulir |
| Pagination | SM laporan memakai Sebelumnya/Berikutnya; SPV dan keuangan menambahkan maksimum tiga nomor halaman serta rentang item |
| File preview | Viewer bersama layar penuh; bukan kartu yang dibatasi lebar shell |

Fokus tautan/tombol di shell menggunakan outline 3px aksen dengan offset -3px. Tombol header memakai outline putih. Beberapa halaman menambah outline cokelat 2px. Disabled berasal dari primitive dan atribut kontrol; drawer akun juga memakai opacity 0.55 dan cursor wait.

Sumber: [Button][button], [ManagerSelect][select], [ManagerDialog][dialog], [Drawer][drawer], [useManagerOverlayBack][overlay-back].

## 6. Beranda, akun, profil, dan bantuan

### Beranda

Urutan layar pada [SiteManagerHomeContent][home]:

1. Header sapaan dan Akun dari shell.
2. Kartu Wilayah Kerja Aktif dengan jumlah area, ikon lokasi, serta tautan status laporan.
3. Menu Utama: enam kartu pintasan dalam grid tiga kolom dan dua baris.
4. Project Kelolaan Aktif, tautan Lihat Semua, lalu kartu project.

Jumlah area berasal dari `summary.areaCount`. Boolean `summary.hasPendingReports` memilih teks dan warna status laporan. Status tanpa kewajiban memakai hijau tetapi tetap menggunakan ikon `TriangleAlert` pada markup sekarang.

[Kartu project Beranda][home-projects] menampilkan kode, jumlah area, nama project, daftar nama SPV, dan peringatan bila ada area tanpa Supervisor. Nama SPV dideduplikasi berdasarkan ID hanya dari area dalam project yang sama; orang berbeda dengan nama sama tetap dipertahankan. Seluruh kartu menuju detail project.

Loading memakai skeleton khusus: satu ringkasan, enam tile, dan satu project. Error memakai retry dari `AsyncStateView`. Ketika `projects` kosong, hanya bagian project menampilkan pesan kosong; ringkasan area dan pintasan tetap tampil. Tidak ada layar kosong Beranda terpisah yang menyembunyikan ringkasan.

### Drawer Akun

[ManagerAccountDrawer][account-drawer] menampilkan identitas, username, status aktif jika tersedia, Profil Saya, Pusat Bantuan, dan Logout. Tidak menampilkan email karena tipe profil akun tidak menyediakan email.

Drawer dibuka dari tombol Akun, memiliki swipe handle dan tombol tutup. Data `/auth/me` diminta ketika drawer terbuka. Sebelum navigasi/logout, penutupan history overlay ditunggu agar Back tidak melompati halaman. Aksi dikunci ketika sedang diproses. Logout menuju login melalui `router.replace` dan memakai mekanisme pembersihan sesi/cache bersama.

### Profil Saya

[ManagerAccount][account] bersifat baca saja: avatar inisial besar, nama, status, username, telepon, jumlah project dan area. Data profil terbaru diprioritaskan, dengan fallback data sesi. Telepon kosong menampilkan “Belum diisi”. Penugasan memiliki skeleton/retry tersendiri. Catatan menyebut akun, kata sandi, dan penugasan dikelola Admin Office; tidak ada form edit profil.

### Pusat Bantuan

[ManagerHelp][help] memiliki empat FAQ dengan accordion satu item terbuka; FAQ keuangan terbuka pada awal. Topik: tenggat rutin, perbedaan laporan, akses area lama, dan ekspor keuangan. Bagian kontak menyediakan WhatsApp dan telepon dengan **nomor dummy yang ditandai di UI**. Kontak ini belum merupakan layanan support terverifikasi.

## 7. Kewajiban, riwayat, dan detail laporan SM

### Hub dan kewajiban

[ManagerReportHub][report-hub] membuka tab Kewajiban secara default; `tab=history` membuka Riwayat. Angka Kewajiban menjumlahkan `currentWeekMissing + overdueMissing` dari query global. Angka Riwayat berasal dari metadata total API melalui permintaan satu item, bukan jumlah kartu pada halaman aktif.

Kewajiban berisi banner Mendesak, judul daftar + filter project, kartu kewajiban, dan pagination bila perlu. Kartu berisi status, identitas area/project, periode minggu, tenggat, dan CTA. Tenggat ditampilkan dari `deadlineAt` API dalam WIB. Rentang minggu mencakup Senin–Minggu; bantuan menyebut batas kirim Sabtu 18.00 WIB.

| Kondisi data | Label | CTA | Warna/penekanan |
| --- | --- | --- | --- |
| `reportId` kosong, `timeliness` bukan `LATE` | Wajib dibuat | Buat Laporan bila `canCreate` | Badge amber, CTA cokelat |
| `reportId` kosong, `timeliness=LATE` | Terlambat - belum dikirim | Buat Susulan bila `canCreate` | Badge dan CTA merah |
| `reportId` ada, tepat waktu | Terkirim tepat waktu | Lihat Laporan | Badge hijau, CTA mengikuti varian submitted |
| `reportId` ada, `timeliness=LATE` | Terkirim terlambat | Lihat Laporan | Badge hijau yang sama dengan submitted; teks membedakan |
| Tidak ada laporan dan `canCreate=false` | Label mengikuti ketepatan waktu | Tidak tersedia, disabled | Tidak memberi tautan pembuatan aktif |

State terkirim diperiksa sebelum terlambat: laporan yang sudah terkirim terlambat tidak berubah menjadi kewajiban belum dikirim. Pengurutan daftar berasal dari hasil API; komponen FE memetakan `items` tanpa menyortir ulang. Sumber: [ManagerObligationCard][obligation-card] dan [helper status/periode][obligation-display].

### Riwayat

Filter project + jenis rutin/mendesak + reset; daftar kartu satu kolom. Kartu menampilkan tanggal, status, identitas lokasi, jumlah foto, preview dua baris, dan Lihat Detail. Status mendesak diprioritaskan sebelum `late`; laporan rutin memakai Terlambat, Tepat Waktu, atau Terkirim bila nilai `late` tidak diketahui.

Daftar diminta per 20 item. Empty state membedakan belum ada laporan terkirim dari error. Pagination hanya muncul untuk lebih dari satu halaman. Sumber: [SiteManagerReportHistory][report-history] dan [ManagerHistoryCard][history-card].

### Detail laporan SM

[Detail SM][report-detail] terdiri dari header + Unduh PDF, kartu metadata, kartu Isi Laporan, dan kartu Foto Dokumentasi. Metadata berisi jenis/status, area, periode/tanggal kejadian, pengirim, tanggal kirim, dan lokasi. Isi paragraf/poin mempertahankan baris baru. Foto pada varian detail berupa daftar vertikal, thumbnail maksimum 180px, caption bila ada, dan tindakan Lihat Ukuran Penuh.

PDF diminta saat klik, tombol disabled ketika pending, label berubah menjadi “Menyiapkan PDF…”, dan kegagalan diberi toast. Tidak ada edit laporan terkirim pada layar detail ini. Sumber: [metadata][report-metadata], [galeri][photo-gallery], [tombol PDF][pdf-button].

## 8. Form laporan dan siklus pengiriman

### Susunan dan konteks

[SiteManagerReportForm][report-form] adalah **satu form vertikal**: header → informasi project → isi laporan → foto → error/status → Batal dan Konfirmasi. Nama komponen `ManagerReportTextStep`/`PhotoStep` merupakan penamaan yang tersisa, bukan navigasi bertahap.

- Rutin masuk dari kewajiban dengan `areaId` dan `weekStart`. Project, area, dan periode tidak dapat dipilih ulang pada konteks rutin.
- Mendesak memakai `type=URGENT`: pilih project dahulu, lalu area dari project tersebut, kemudian tanggal kejadian. Mengubah project menghapus area terpilih.
- Tanggal maksimum mengikuti `businessDate` dari form-context API, fallback tanggal Jakarta. Setelah sesi unggahan dimulai, konteks mendesak dikunci.
- Server menentukan `canCreate`, `blockedReason`, dan laporan yang sudah ada. Konfirmasi disabled ketika konteks belum dapat dipastikan, sedang refetch, atau tidak berizin.
- Konteks kartu saat ini menampilkan Project, Area, Periode/Tanggal. Tidak ada baris tenggat khusus pada kartu form.

### Isi dan validasi

| Input | Aturan implementasi |
| --- | --- |
| Area | UUID valid |
| Tanggal | Format ISO date pada schema; konteks server memeriksa kelayakan laporan |
| Isi | 1–50 blok, tipe `paragraph` atau `bullet` |
| Teks per blok | Setelah trim, minimal satu dan maksimal 5.000 karakter |
| Total teks | Maksimal 50.000 karakter |
| Foto | Wajib 1–20 file |
| Format/ukuran file | JPEG/PNG/WebP, ukuran lebih dari nol dan maksimal `5 × 1024 × 1024` byte; copy UI menyebut 5 MB |
| Keterangan foto | **Opsional**, maksimal 500 karakter |

Tambah Poin menambahkan blok bertipe bullet. Setiap blok memiliki pemilih Paragraf/Poin, textarea, dan tombol hapus jika jumlah blok lebih dari satu. Error ditempatkan dekat input atau pada alert umum. Sumber: [schema dan validasi foto][report-schema], [editor teks][text-editor], [foto form][photo-editor].

Foto tampil dalam grid dua kolom, aspect ratio 4:3, caption inline, hapus di pojok gambar, dan tile Tambah Foto. Persiapan memakai utilitas kompresi bersama dengan target 0,8MB dan sisi maksimum 1600px; ukuran hasil bukan jaminan selalu tepat 0,8MB. File asli tetap harus lolos batas input sebelum persiapan.

### Konfirmasi dan status

Konfirmasi awal memvalidasi konteks, isi, dan foto sebelum membuka Ringkasan Laporan. Dialog memuat konteks, seluruh blok isi, serta foto/caption. Konfirmasi di dialog memvalidasi ulang sebelum submit. Batal pada dialog menutup ringkasan tanpa menghapus isian.

| State submit | Yang dilihat/dapat dilakukan pengguna |
| --- | --- |
| `idle` | Mengisi dan membuka ringkasan |
| `uploading` | Form terkunci, progres/status per foto, Batal tersedia |
| `saving` | “Menyimpan laporan…”, kirim ulang tidak tersedia |
| `unknown` | Hasil kirim belum diketahui, gunakan Periksa hasil pengiriman |
| `failed` | Pesan kegagalan; retry/koreksi sesuai kondisi |
| `submitted` | Overlay sukses setelah hasil server terkonfirmasi, kemudian navigasi ke detail |

Status per foto: Menyiapkan, Gagal, Terunggah, Perlu dipilih ulang, Format/ukuran tidak sesuai, Menunggu unggahan, Mengunggah persen, Memastikan unggahan, dan Siap dikirim. Persentase 100% belum otomatis berarti file terkonfirmasi; `storedFileId` yang menentukan status Terunggah.

Draft memakai `sessionStorage` dengan key berdasarkan user, tipe, area, dan minggu. Teks/metadata foto dapat dipulihkan pada tab yang sama; byte file lokal tidak disimpan sehingga foto yang belum terunggah perlu dipilih ulang. Sesi server yang expired/cancelled mereset identitas sesi dan referensi file saat pemulihan. Ini bukan dukungan offline penuh.

Batal membuka konfirmasi keluar; isian sementara dan sesi unggahan dibatalkan setelah konfirmasi berhasil. Saat hasil penyimpanan belum pasti, sistem memeriksa status dahulu. ID laporan stabil dan rekonsiliasi mencegah pengiriman ulang buta. Keluar/refresh dengan isian juga memasang guard browser. Sumber: [draft][draft-hook], [submission][submit-hook], [dialog konfirmasi][confirmation], [state foto][photo-state].

## 9. Laporan Supervisor

### Daftar

[SupervisorReportList][spv-list] membaca laporan tim, 20 item per halaman, diurutkan API berdasarkan `reportDate desc`. Filter area dan tanggal tersimpan di URL. Opsi area berasal dari bootstrap dan dideduplikasi berdasarkan area ID. Tanggal dipilih melalui dialog dengan Terapkan/Semua Tanggal.

Hasil dikelompokkan berdasarkan tanggal **dalam halaman hasil yang sedang terbuka**. Kartu memuat project/area, Tepat Waktu/Terlambat, nama Supervisor, preview dua baris, jumlah foto, dan Lihat Detail. Pagination menampilkan rentang item, hingga tiga nomor halaman, dan status halaman.

Error pemuatan opsi area ditampilkan terpisah dari error daftar. Empty state dengan filter memberi petunjuk mengganti area/tanggal; halaman kosong setelah pagination dapat kembali ke halaman pertama.

### Detail

[Detail SPV][spv-detail] terdiri dari header, kartu informasi, kartu isi, dan kartu foto. Informasi: jenis pekerjaan/no-work, ketepatan waktu, tanggal laporan, project, area, Supervisor, nomor laporan, waktu kirim, lokasi opsional, cuaca dan jumlah pekerja bila tersedia. Waktu kirim mengikuti timezone project, berbeda dari formatter laporan SM yang memakai WIB tetap.

Narasi menampilkan Pekerjaan hari ini atau Alasan tidak ada pekerjaan; Kendala lapangan dan Rencana berikutnya hanya muncul bila berisi data. Foto pertama memenuhi lebar grid, sisanya dua kolom; di bawah 360px seluruhnya satu kolom. Caption mempertahankan baris baru. Tidak ada tombol PDF atau edit pada detail SPV saat ini.

Sumber: [informasi][spv-information], [narasi][spv-narrative], [foto][spv-photos], [CSS daftar][spv-css], [CSS detail][spv-detail-css].

## 10. Keuangan

Diperbarui **13 Desember 2026** untuk revisi end-to-end. Susunan referensi pengguna mengikuti standar visual bagian 17: header charcoal, kanvas hangat, kartu putih, aksen cokelat dan Inter. Navigasi utama SM dipertahankan.

### Ringkasan proyek

Urutan: header + Ekspor Excel → pemilih satu project → minggu Senin–Minggu → tab Ringkasan/Transaksi → KPI → diagram kategori → rekap area. Tab awal **Ringkasan**. Total proyek berarti seluruh **area berizin** dalam konteks minggu terpilih.

KPI menampilkan total rupiah, jumlah transaksi, foto bukti dan area berizin. Donut/legenda memakai agregasi server; legenda diurutkan dari nominal terbesar. Pilih irisan atau baris legenda untuk menyorot kategori dan mengganti isi tengah; pilih ulang untuk kembali ke total. Periode kosong menampilkan cincin abu-abu dan Rp 0.

Rekap area memuat kode/nama, total, jumlah transaksi, kontribusi terhadap cakupan proyek, dan SPV yang **mencatat transaksi**, termasuk beberapa SPV bila ada pergantian. Area berizin tanpa transaksi tetap Rp 0, tanpa klaim belum melapor. Kartu area membuka detail area.

### Transaksi dan detail area

Tab Transaksi menyediakan chip area, kategori dan urutan terbaru/terlama/nominal terbesar. Sort database berlangsung sebelum pagination 20 item, ID menjadi pembeda stabil. Jumlah/total hasil filter terpisah dari rekap proyek dan angka tab yang selalu tanpa filter transaksi.

Kartu memuat area, tanggal, nama SPV, nominal, kategori, keterangan, maksimal tiga thumbnail dengan sisa jumlah foto, dan Lihat Bukti. Badge netral; warna kategori hanya pada grafik/legenda.

Detail area memakai header fokus dengan Kembali, nama area, project/periode dan Ekspor, tanpa navigasi bawah. Konten: KPI/kontribusi, SPV pencatat, donut dan transaksi area. Kembali menuju Ringkasan dan memulihkan scroll bila halaman masih terpasang. Browser Back mengikuti URL.

### Viewer bukti

Dialog menunjukkan konteks project/area, SPV/tanggal, posisi transaksi **pada halaman aktif**, posisi foto, kategori, nominal dan keterangan. Foto mendukung panah, swipe horizontal saat tidak zoom, tombol pilihan foto, perbesar/kecilkan serta scroll untuk membaca nota. Pindah transaksi mereset foto/zoom. Navigasi berhenti pada batas halaman; pagination daftar digunakan untuk halaman lain. Bukti tunggal legacy tetap didukung.

Berkas memakai endpoint privat dan cache existing, tanpa URL Drive publik. Penutupan modal bukti/ekspor menunggu history overlay selesai sebelum navigasi berikutnya.

### State, cakupan dan ekspor

State URL: `projectId,weekStart,tab,detailAreaId,areaId,category,sortBy,page`. Ganti project/minggu mereset detail/filter/sort/page, mempertahankan tab. Filter/sort mereset page. Project default adalah project pertama pada context minggu tersebut. Minggu/project/area invalid menampilkan alert dan menonaktifkan query data. Kegagalan memakai error/retry, bukan Rp 0 palsu.

Context berasal dari penugasan yang overlap minggu atau transaksi historis dalam minggu tersebut yang sah. Izin **setiap transaksi** tetap berdasarkan tanggal pengeluaran; area/project terhapus dikecualikan. Area nol bukan bukti kewajiban SPV yang belum dipenuhi.

Ekspor Ringkasan = seluruh area berizin project/minggu; Transaksi = scope filter; Detail = area/minggu tanpa filter kategori tab proyek. Konfirmasi menunjukkan project, periode, area, kategori dan jumlah seluruh hasil. Workbook existing `.xlsx` memuat jumlah foto tanpa bytes foto. Tombol nonaktif bila scope/loading/error/hasil nol; session generation guard tetap digunakan.

Modul membaca, merekap, membuka bukti dan ekspor; tidak menambah status dicek/klarifikasi atau persetujuan. Tidak mengubah form SPV atau schema database. Verifikasi: [Revisi Keuangan SM 13 Desember](docs/REVISI-KEUANGAN-SM-2026-12-13.md).

## 11. Project, Drawing, dan Comms

[Daftar project][projects] menampilkan kode/nama, jumlah area/Supervisor, jumlah area tanpa penugasan Supervisor, dan Detail project. Pagination memakai state lokal dan API 20 item; tidak ditulis ke URL.

[Detail project][project-detail] menampilkan identitas, jumlah area/Supervisor, tautan Drawing/Comms beserta count bila tersedia, kemudian kartu area. Setiap area menampilkan Supervisor atau Belum ditugaskan, serta tanggal mulai penugasan SM.

[ManagerProjectFiles][project-files] menampilkan judul, input pencarian, dan daftar dokumen. Drawing hanya memakai pencarian; Comms menambahkan tab Comms In/Out. Mengubah arah Comms menghapus pencarian. Search berubah langsung menjadi query key/parameter; tidak ada debounce eksplisit di hook ini.

Kartu file memuat nama, ukuran dibulatkan ke atas dalam KB, dan Buka dokumen. API Comms meminta `attachmentsOnly=true` lalu memetakan lampiran yang punya path/ID; layar ini bukan daftar seluruh percakapan atau surat tanpa lampiran. PDF dan JPEG/PNG/WebP masuk viewer bersama; jenis lain dibuka melalui utilitas file. Tidak ada upload, revisi Drawing, atau composer Comms pada komponen SM ini.

## 12. State data, media, dan autentikasi

**Pembaruan 14 Desember 2026:** loading aktif SM kini menggunakan pola bersama antara pemeriksaan sesi, route dan query, melalui adapter `ManagerAsyncStateView` di atas `AsyncStateView`. Rincian dan batas perilaku terbaru ada pada bagian 18.

### Pemuatan data

[AsyncStateView][async-state] mengurutkan keputusan: loading → error → data tidak tersedia/empty predicate → children. Loading default berupa skeleton menyerupai baris; beberapa halaman mengganti dengan skeleton khusus. Error memakai `ErrorState` dengan Coba Lagi bila handler diberikan. Empty memakai `EmptyState` dengan judul, deskripsi, dan tindakan opsional.

| Region | Loading/error/empty yang benar-benar tersedia |
| --- | --- |
| Auth bootstrap | Skeleton workspace ketika sesi diperiksa; route menunggu keputusan autentikasi |
| Beranda | Skeleton khusus, retry API, pesan kosong pada daftar project |
| Profil | Data profil fallback ke sesi; penugasan memiliki skeleton/retry; tidak ada panel error profil khusus |
| Kewajiban/riwayat | AsyncStateView, empty spesifik, pagination kondisional |
| Form | Pemulihan draft, pemeriksaan konteks, error bootstrap area mendesak, status unggah/simpan/tidak pasti |
| SPV | State daftar/detail; error opsi area independen; empty dengan reset halaman bila perlu |
| Keuangan | State konteks, summary, transaksi dipisah; cakupan invalid dan empty nol transaksi memiliki tindakan sendiri |
| Project/dokumen | AsyncStateView dan pesan kosong; detail memakai empty default bila data undefined |
| Gambar | Placeholder, skeleton, atau gambar; viewer SM mengaktifkan retry gambar |

Provider Query mengatur default `staleTime: 30s`, retry satu kali, dan tidak refetch saat window focus. Bootstrap Home mengubah stale menjadi 60s dan gc 5 menit. Konteks form memakai `retry:false`. Setelah submit sukses, cache laporan SM dan bootstrap diinvalidasi. Sumber: [AppProviders][providers], [hook Home][home-hook], [hook konteks form][context-hook].

### Media dan file

`StoredFileImage` membaca file melalui utilitas file/cache yang terhubung ke sesi, bukan memakai URL publik buatan. Gambar dimuat ketika mendekati viewport dengan margin observer 240px atau saat eager/cache memungkinkan. Fallback statis berupa ikon gambar; viewer adalah jalur yang menyediakan retry eksplisit.

[Viewer file][file-viewer] memakai dialog layar penuh gelap, judul/nama file, tutup, zoom 40–400% dalam langkah 25%, sesuaikan, unduh, dan pemilih halaman PDF bila lebih dari satu. Pada lebar di bawah 360px, label beberapa tombol disembunyikan tetapi label aksesibel tetap tersedia. Viewer dapat melampaui lebar shell 448px.

### Sesi dan izin

`AuthBootstrap` memeriksa sesi server dan mengarahkan role yang tidak cocok. Data akun dipakai untuk nama/inisial dan akses, bukan angka contoh. Pergantian akun/logout membersihkan query/file cache dan pekerjaan privat melalui mekanisme bersama. Draft diberi namespace user; unggahan, ekspor, dan PDF memeriksa generasi autentikasi untuk menghindari penyajian hasil dari sesi lama.

Disabled/filter FE tidak menggantikan otorisasi server. Dokumen ini memetakan perilaku FE dan panggilan API, bukan mengaudit implementasi izin backend. Sumber: [AuthBootstrap][auth-bootstrap], [auth store][auth-store], [AppProviders][providers].

## 13. Responsivitas, aksesibilitas, dan gerak

### Adaptasi layar

- Lebar shell tetap maksimum 448px pada desktop. Tidak ada sidebar desktop atau grid multi-panel untuk workspace ini.
- Breakpoint lokal yang dominan adalah `max-width:359px`: brand/label mengecil, toolbar membungkus, padding turun, metadata detail/form berubah satu kolom.
- Menu Beranda tetap tiga kolom pada breakpoint sempit; bukan otomatis dua kolom.
- Foto form tetap dua kolom; foto detail SPV menjadi satu kolom di bawah 360px.
- Filter chip keuangan sengaja dapat scroll horizontal. Popup area SPV dibatasi sampai 320px dan viewport; popup filter keuangan sampai 360px dan viewport.
- Safe area digunakan pada header, navigasi bawah, drawer, dan footer viewer. Drawer menggunakan batas tinggi viewport dan scroll internal.
- Sebagian primitive bersama mempunyai breakpoint berdasarkan lebar viewport perangkat; shell sempit di desktop tidak otomatis membuat primitive bertindak seperti viewport ponsel. Tinggi minimum workspace mengoreksi sebagian ukuran kontrol.

### Pola aksesibilitas yang ada

Route loading memakai status/busy; alert error memakai `role="alert"`; field, ikon aksi, dan navigasi memiliki label pada banyak titik; status aktif memakai `aria-current`; pilihan kategori drawer memakai `aria-pressed`. Gambar memiliki alt dari caption atau fallback, dan ikon dekoratif pada komponen SM umumnya `aria-hidden`.

Dialog/Drawer memakai primitive Base UI. `useManagerOverlayBack` menambahkan history entry dengan URL yang sama agar Back menutup overlay. `closeManagerOverlayBeforeNavigation` menunggu penutupan sebelum pindah route. Form menambahkan guard keluar untuk isian yang belum selesai.

Keberadaan atribut/primitive bukan bukti lulus audit aksesibilitas. Kontras, urutan fokus, pembaca layar, focus return, serta target sentuh semua varian masih membutuhkan uji runtime.

### Gerak

- `home-account.css` menonaktifkan animation/transition di shell, drawer akun, dan overlay akun ketika `prefers-reduced-motion:reduce`.
- Accordion Bantuan memakai animasi buka/tutup 240ms dengan tinggi panel Base UI yang dipetakan ke variabel animasi.
- Drawer bersama memiliki gesture dan transisi primitive; style dasarnya mencantumkan transform/height/opacity/filter. Jangan menyebut implementasi seluruhnya transform-only.
- Overlay sukses laporan memakai Motion: fade/geser, lingkaran hijau, check, ring, dan teks berurutan; `MotionConfig` serta `useReducedMotion` menyederhanakan gerak. Overlay otomatis selesai setelah 2.800ms atau lewat tombol.
- Splash yang terhubung saat ini adalah splash bersama pada layout auth. Rancangan Lottie tosca setelah login SM dalam draft lama belum terhubung ke layout SM yang dibaca.

Sumber: [CSS Bantuan][profile-css], [drawer styles][drawer-styles], [overlay sukses][success-overlay], [konfigurasi motion][motion-config], [layout auth][auth-layout].

## 14. Perbedaan dan pekerjaan desain yang masih terbuka

Bagian ini mencatat kondisi runtime dan pekerjaan yang masih terbuka. Arah visual yang sudah disepakati untuk target berikutnya tercantum pada bagian 17; keputusan tersebut belum diterapkan ke UI.

| Temuan | Bukti dan implikasi |
| --- | --- |
| Dokumen lama belum mewakili runtime | Root design.md menjelaskan ochre/charcoal, tiga font lain, enam bottom nav, dan prototipe terpisah; runtime memakai Inter, cokelat/indigo, empat bottom nav |
| Header, kanvas, dan aksen berbeda antar halaman | Runtime masih memadukan header cokelat, primary `#4338ca`, aksen `#4935ee`, serta enam warna pintasan. Target yang disepakati: header charcoal `#211E1B`, kanvas `#F7F6F3`, aksen cokelat `#6F4E37`, dan pintasan Beranda netral dengan ikon cokelat seragam. Belum diterapkan ke UI |
| Belum ada satu sumber token runtime | Sembilan CSS ditambah utility Tailwind dan styles bersama; warna/jarak/radius literal masih tersebar. Bagian 17 menetapkan nilai target, tetapi implementasi runtime belum dipindahkan ke satu sumber token |
| Komentar historis tidak selalu sesuai CSS | Komentar home-account.css masih menyebut header indigo-purple, sementara nilai header sekarang cokelat |
| Bobot font perlu diselaraskan | CSS memakai 700/750/800, sedangkan Inter pada root hanya meminta 400/500/600. Target yang disepakati adalah 400/500/600/700; konfigurasi font dan hasil render masih perlu diperbarui serta diperiksa |
| Status Beranda tanpa kewajiban masih memakai ikon peringatan | Teks/warna berganti, ikon TriangleAlert tetap sama pada kedua kondisi |
| Label overlay sukses berbeda dari tujuan handler | Tombol “Kembali ke Daftar Laporan” dipakai ulang; `navigateAfterSuccess` menuju `/reports/[id]` |
| State URL belum merata | Project pagination dan pencarian/arah dokumen lokal; filter laporan/keuangan di URL. Kembali dari detail SM/SPV tidak mempertahankan filter sebelumnya |
| Warna status terlambat belum konsisten | Laporan yang sudah terkirim terlambat masih memakai tone hijau yang sama dengan laporan tepat waktu. Targetnya mempertahankan makna status secara semantik: terlambat memakai merah, tepat waktu memakai hijau; status terkirim tetap dijelaskan melalui label |
| Beberapa pola belum sesuai Floor Hallmark | Titik status, metadata dengan pemisah, label uppercase detail, dan `transition-all` pada primitive bersama masih ada; dokumen ini tidak menyatakan audit Hallmark lulus |
| Bahasa dan skala belum seragam | Campuran Project/Proyek, SPV/Supervisor, sentence/title case; metadata tertentu 10–11px; bentuk badge dan radius beragam. Skala tipografi dan radius kartu target sudah ditetapkan pada bagian 17; istilah produk masih perlu diputuskan |
| Kontak Bantuan masih dummy | UI secara eksplisit menandai nomor sementara; jangan menganggapnya kontak produksi |
| Implementasi keuangan lama masih tersimpan | `ExpenseSummaryAndHistory.tsx`, `expense.hooks.ts`, dan `expense.api.ts` bukan jalur komponen route finance aktif; nama `exportCsv` pada API lama bukan perilaku ekspor halaman sekarang |

## 15. Panduan melanjutkan desain dan batas verifikasi

### Saat menambah atau mengubah layar

1. Mulai dari route aktif dan pemilik header. Hindari menambahkan header kedua pada halaman yang sudah mengelola header sendiri.
2. Pertahankan shell 448px, safe area, dan ruang navigasi bawah sampai ada keputusan eksplisit mengubah shell.
3. Gunakan komponen bersama yang sudah dipakai; portal Select/Dialog/Drawer memerlukan theme SM karena kontennya dipasang di luar shell.
4. Pisahkan jenis laporan, ketepatan waktu, dan status tersimpan. Foto siap lokal bukan foto terunggah; hasil kirim tidak pasti bukan sukses.
5. Ikuti konteks izin dari API. Jangan menyatukan daftar area aktif Beranda dengan cakupan keuangan tanpa memeriksa kontraknya.
6. Saat merapikan warna/hierarki, pertahankan semua tujuan menu, parameter URL, state pemulihan, dan tindakan retry/cancel/reconcile.
7. Sebelum menjadikan aturan baru sebagai standar, ubah spesifikasi yang relevan secara sengaja; rekomendasi pada bagian 14 belum merupakan implementasi.

### Cakupan pembacaan dan verifikasi dokumen

Dokumen disusun dari seluruh entry route SM, shell dan wrapper overlay, komponen layar aktif, sembilan stylesheet workspace, hook/API/schema yang menentukan perilaku, serta komponen bersama untuk state, foto, viewer, autentikasi, dan sukses pengiriman. Pemeriksaan referensi file dilakukan saat penyusunan.

Tidak menjalankan server FE/BE, mengambil data akun, menguji API, atau melakukan pemeriksaan browser dalam tugas dokumentasi ini. Ukuran, warna, urutan, dan status di atas merupakan hasil pembacaan source, bukan screenshot terukur atau bukti lulus runtime. Tidak menjalankan ulang test/build untuk perubahan Markdown saja. Angka domain berasal dari tipe/API, tanpa angka operasional contoh yang dianggap data nyata.

### Sumber inti

| Area | Sumber |
| --- | --- |
| Entry dan urutan CSS | [Layout SM][layout], [root layout][root-layout] |
| Shell dan navigasi | [Shell][shell], [Header][header], [Bottom navigation][bottom-nav] |
| Fondasi CSS | [Workspace][workspace-css], [Beranda/Akun][home-css], [Profil/Bantuan][profile-css] |
| Laporan | [Hub][report-hub], [CSS daftar][reports-css], [form][report-form], [CSS form][form-css], [detail][report-detail], [CSS detail][detail-css] |
| SPV | [Daftar][spv-list], [detail][spv-detail], [CSS daftar][spv-css], [CSS detail][spv-detail-css] |
| Keuangan | [Konten utama][finance], [CSS][finance-css], [API][finance-api] |
| Project dan dokumen | [Daftar][projects], [detail][project-detail], [file][project-files], [API][project-api] |
| State dan media | [AsyncStateView][async-state], [StoredFileImage][stored-image], [Viewer][file-viewer] |
| Lifecycle | [Draft][draft-hook], [submit][submit-hook], [overlay Back][overlay-back], [provider][providers] |

## 16. Inventaris token CSS aktual

Tabel berikut menyalin deklarasi `--sm-*` dari stylesheet workspace saat dokumen dibuat. Ini bukan pemindahan token atau penggantian CSS. Variabel semantik `.site-manager-shell` seperti `--primary` tetap berada pada [site-manager-ui.css][workspace-css].

### finance.css

Sumber: [finance.css](src/workspaces/fields/site-manager/finance.css).

| Token | Nilai |
| --- | --- |
| `--sm-finance-meal` | `#3b82f6` |
| `--sm-finance-transport-fuel` | `#14b8a6` |
| `--sm-finance-lodging` | `#8b5cf6` |
| `--sm-finance-material-supplies` | `#f59e0b` |
| `--sm-finance-other` | `#94a3b8` |

### home-account.css

Sumber: [home-account.css](src/workspaces/fields/site-manager/home-account.css).

| Token | Nilai |
| --- | --- |
| `--sm-font` | `var(--font-inter), ui-sans-serif, system-ui, sans-serif` |
| `--sm-ink` | `#0f172a` |
| `--sm-muted` | `#64748b` |
| `--sm-secondary` | `#475569` |
| `--sm-paper` | `#ffffff` |
| `--sm-canvas` | `#f8fafc` |
| `--sm-rule` | `#dfe6f0` |
| `--sm-accent` | `#4935ee` |
| `--sm-accent-soft` | `#eef0ff` |
| `--sm-header-start` | `#2c2219` |
| `--sm-header-end` | `#251c15` |
| `--sm-header-text` | `#e5d9cb` |
| `--sm-header-avatar` | `#65503c` |
| `--sm-header-avatar-rule` | `#aa9178` |
| `--sm-header-button` | `rgb(255 255 255 / 0.13)` |
| `--sm-header-button-hover` | `rgb(255 255 255 / 0.23)` |
| `--sm-header-button-rule` | `rgb(255 255 255 / 0.28)` |
| `--sm-warning-bg` | `#fffbeb` |
| `--sm-warning-rule` | `#fcd34d` |
| `--sm-warning-ink` | `#92400e` |
| `--sm-warning-icon` | `#d97706` |
| `--sm-danger` | `#be123c` |
| `--sm-danger-bg` | `#fff1f2` |
| `--sm-danger-rule` | `#fecdd3` |
| `--sm-green-bg` | `#ecfdf5` |
| `--sm-green` | `#047857` |
| `--sm-routine-bg` | `#dbeafe` |
| `--sm-routine` | `#164bff` |
| `--sm-urgent-bg` | `#ffedd5` |
| `--sm-urgent` | `#c2410c` |
| `--sm-history-bg` | `#ccfbf1` |
| `--sm-history` | `#0f766e` |
| `--sm-supervisor-bg` | `#fef3c7` |
| `--sm-supervisor` | `#b45309` |
| `--sm-finance-bg` | `#d1fae5` |
| `--sm-finance` | `#047857` |
| `--sm-project-bg` | `#e0e7ff` |
| `--sm-shadow` | `0 2px 3px rgb(15 23 42 / 0.06)` |
| `--sm-raised-shadow` | `0 3px 5px rgb(15 23 42 / 0.16)` |
| `--sm-backdrop` | `rgb(15 23 42 / 0.50)` |
| `--sm-handle` | `#cbd5e1` |

### profile-help.css

Sumber: [profile-help.css](src/workspaces/fields/site-manager/profile-help.css).

| Token | Nilai |
| --- | --- |
| `--sm-contact-green` | `#059669` |
| `--sm-contact-green-hover` | `#047857` |

### report-form.css

Sumber: [report-form.css](src/workspaces/fields/site-manager/report-form.css).

| Token | Nilai |
| --- | --- |
| `--sm-form-context-rule` | `#ded1c1` |
| `--sm-form-context-header` | `#55402d` |

### reports.css

Sumber: [reports.css](src/workspaces/fields/site-manager/reports.css).

| Token | Nilai |
| --- | --- |
| `--sm-report-canvas` | `#faf8f5` |
| `--sm-report-rule` | `#e4dfd9` |
| `--sm-report-muted` | `#756f67` |
| `--sm-report-orange` | `#a45a25` |
| `--sm-report-orange-bg` | `#fff8ee` |
| `--sm-report-orange-rule` | `#ebd3b7` |
| `--sm-report-late` | `#b32626` |
| `--sm-report-late-hover` | `#941e1e` |
| `--sm-report-late-bg` | `#fce4e4` |
| `--sm-report-due` | `#8a5a16` |
| `--sm-report-due-bg` | `#fbefd9` |

### supervisor-reports.css

Sumber: [supervisor-reports.css](src/workspaces/fields/site-manager/supervisor-reports.css).

| Token | Nilai |
| --- | --- |
| `--sm-spv-on-time-bg` | `#d1fae5` |
| `--sm-spv-on-time-rule` | `#6ee7b7` |
| `--sm-spv-late-bg` | `#fee2e2` |
| `--sm-spv-late-rule` | `#fca5a5` |
| `--sm-spv-option-active` | `#f1e9df` |


[layout]: <src/app/(fields)/fields/site-manager/layout.tsx>
[root-layout]: src/app/layout.tsx
[history-route]: <src/app/(fields)/fields/site-manager/history/page.tsx>
[shell]: src/workspaces/fields/site-manager/shell/SiteManagerAppShell.tsx
[header]: src/workspaces/fields/site-manager/shell/ManagerHeader.tsx
[bottom-nav]: src/workspaces/fields/site-manager/shell/SiteManagerBottomNavigation.tsx
[workspace-css]: src/workspaces/fields/site-manager/site-manager-ui.css
[home-css]: src/workspaces/fields/site-manager/home-account.css
[profile-css]: src/workspaces/fields/site-manager/profile-help.css
[reports-css]: src/workspaces/fields/site-manager/reports.css
[form-css]: src/workspaces/fields/site-manager/report-form.css
[detail-css]: src/workspaces/fields/site-manager/report-detail.css
[finance-css]: src/workspaces/fields/site-manager/finance.css
[spv-css]: src/workspaces/fields/site-manager/supervisor-reports.css
[spv-detail-css]: src/workspaces/fields/site-manager/supervisor-report-detail.css
[button]: src/shared/components/ui/button.tsx
[select]: src/workspaces/fields/site-manager/shell/ManagerSelect.tsx
[dialog]: src/workspaces/fields/site-manager/shell/ManagerDialog.tsx
[drawer]: src/shared/components/ui/drawer.tsx
[drawer-styles]: src/shared/components/ui/drawer-styles.ts
[overlay-back]: src/workspaces/fields/site-manager/shell/use-manager-overlay-back.ts
[home]: src/workspaces/fields/site-manager/features/home/components/SiteManagerHomeContent.tsx
[home-projects]: src/workspaces/fields/site-manager/features/home/components/ManagerHomeProjects.tsx
[account-drawer]: src/workspaces/fields/site-manager/shell/ManagerAccountDrawer.tsx
[account]: src/workspaces/fields/site-manager/features/home/components/ManagerAccount.tsx
[help]: src/workspaces/fields/site-manager/features/home/components/ManagerHelp.tsx
[report-hub]: src/workspaces/fields/site-manager/features/reports/components/ManagerReportHub.tsx
[obligation-card]: src/workspaces/fields/site-manager/features/reports/components/ManagerObligationCard.tsx
[obligation-display]: src/workspaces/fields/site-manager/features/reports/lib/manager-obligation-display.ts
[report-history]: src/workspaces/fields/site-manager/features/reports/components/SiteManagerReportHistory.tsx
[history-card]: src/workspaces/fields/site-manager/features/reports/components/ManagerHistoryCard.tsx
[report-detail]: src/workspaces/fields/site-manager/features/reports/components/SiteManagerReportDetail.tsx
[report-metadata]: src/workspaces/fields/site-manager/features/reports/components/ManagerReportMetadata.tsx
[photo-gallery]: src/workspaces/fields/site-manager/features/reports/components/ManagerPhotoGallery.tsx
[pdf-button]: src/shared/components/reports/SiteManagerPdfButton.tsx
[report-form]: src/workspaces/fields/site-manager/features/reports/components/SiteManagerReportForm.tsx
[report-schema]: src/workspaces/fields/site-manager/features/reports/schemas/manager-report.schema.ts
[text-editor]: src/workspaces/fields/site-manager/features/reports/components/ManagerReportTextStep.tsx
[photo-editor]: src/workspaces/fields/site-manager/features/reports/components/ManagerReportPhotoStep.tsx
[draft-hook]: src/workspaces/fields/site-manager/features/reports/hooks/use-manager-draft.ts
[submit-hook]: src/workspaces/fields/site-manager/features/reports/hooks/use-manager-submission.ts
[confirmation]: src/workspaces/fields/site-manager/features/reports/components/ManagerReportConfirmation.tsx
[photo-state]: src/workspaces/fields/site-manager/features/reports/lib/manager-photo-state.ts
[spv-list]: src/workspaces/fields/site-manager/features/supervisor-reports/components/SupervisorReportList.tsx
[spv-detail]: src/workspaces/fields/site-manager/features/supervisor-reports/components/SiteManagerSupervisorReportDetail.tsx
[spv-information]: src/workspaces/fields/site-manager/features/supervisor-reports/components/ManagerSupervisorInformation.tsx
[spv-narrative]: src/workspaces/fields/site-manager/features/supervisor-reports/components/ManagerSupervisorNarrative.tsx
[spv-photos]: src/workspaces/fields/site-manager/features/supervisor-reports/components/ManagerSupervisorPhotos.tsx
[finance]: src/workspaces/fields/site-manager/features/finance/ManagerFinanceContent.tsx
[finance-filters]: src/workspaces/fields/site-manager/features/finance/ManagerFinanceFilters.tsx
[finance-summary]: src/workspaces/fields/site-manager/features/finance/ManagerFinanceSummary.tsx
[finance-transactions]: src/workspaces/fields/site-manager/features/finance/ManagerFinanceTransactions.tsx
[finance-api]: src/workspaces/fields/site-manager/features/finance/api/manager-finance.api.ts
[finance-display]: src/workspaces/fields/site-manager/features/finance/manager-finance-display.ts
[projects]: src/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectList.tsx
[project-detail]: src/workspaces/fields/site-manager/features/projects/components/SiteManagerProjectDetailContent.tsx
[project-files]: src/workspaces/fields/site-manager/features/projects/components/ManagerProjectFiles.tsx
[project-api]: src/workspaces/fields/site-manager/features/projects/api/manager-project.api.ts
[async-state]: src/shared/components/ui/AsyncStateView.tsx
[providers]: src/shared/providers/AppProviders.tsx
[home-hook]: src/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap.ts
[context-hook]: src/workspaces/fields/site-manager/features/reports/hooks/use-manager-form-context.ts
[stored-image]: src/shared/components/files/StoredFileImage.tsx
[file-viewer]: src/shared/components/files/ProjectFilePreviewDialog.tsx
[auth-bootstrap]: src/app/auth/AuthBootstrap.tsx
[auth-store]: src/core/auth/auth.store.ts
[success-overlay]: src/shared/components/reports/ReportSuccessOverlay.tsx
[motion-config]: src/core/config/motion.config.ts
[auth-layout]: <src/app/(auth)/layout.tsx>

## 17. Standar visual target yang disepakati

**Status penerapan, 13 Desember 2026:** standar visual bagian ini sudah diterapkan pada FE Site Manager. Bagian 1–16 dipertahankan sebagai snapshot sebelum penerapan. Pengujian lanjutan dihentikan sesuai permintaan pengguna; tidak ada klaim verifikasi runtime menyeluruh.

### Warna

| Peran | Nilai target |
| --- | --- |
| Header | `#211E1B` |
| Kanvas halaman | `#F7F6F3` |
| Permukaan kartu | `#FFFFFF` |
| Teks utama | `#202124` |
| Garis/border | `#E7E3DC` |
| Aksen utama | `#6F4E37` |
| Hover aksen | `#5C402E` |

Aksen utama dipakai bersama untuk tombol utama, tab aktif, navigasi aktif, dan focus ring. Kartu pintasan Beranda memakai permukaan netral dengan ikon cokelat yang sama. Warna status tetap menyatakan makna—hijau untuk sukses/tepat waktu, amber untuk perhatian, merah untuk terlambat atau bahaya. Warna kategori Keuangan tetap dipakai pada grafik dan legendanya saja. Nilai persis warna sekunder dan status masih perlu dinormalisasi dari token saat implementasi.

### Tipografi

- Font workspace: Inter.
- Bobot yang dipakai: 400, 500, 600, dan 700; hindari bobot CSS 650, 750, dan 800.
- Judul halaman umum: 24px; halaman fokus seperti form/detail: 20px.
- Judul bagian/kartu: 18–20px.
- Isi utama: 14–16px.
- Metadata: minimum 12px.
- Konfigurasi font harus memuat bobot yang benar-benar dipakai agar browser tidak membuat bobot semu.

### Spacing dan bentuk

| Elemen | Ukuran target |
| --- | ---: |
| Shell maksimum | 448px, mengikuti pola mobile-first saat ini |
| Gutter konten | 20px |
| Padding kartu | 16px |
| Jarak antarbagian | 24px |
| Radius kartu | 16px |
| Skala spacing | 4, 8, 12, 16, 20, 24, 32px |

Gunakan skala ini untuk halaman dan komponen bersama. Perbedaan yang dibutuhkan form, detail, drawer, atau viewer harus menjadi varian bernama dengan alasan fungsi, bukan angka lokal tanpa pola. Tinggi tombol, radius tombol/badge, dan intensitas shadow belum ditetapkan.

### Header, navigasi, dan komponen

- Header memakai warna charcoal dan padding samping 20px di semua halaman.
- Brand dan tombol Akun hanya tampil di Beranda; halaman dalam mempertahankan judul dan tombol Kembali sesuai konteks.
- Judul header halaman umum 24px; halaman fokus seperti form/detail 20px.
- Struktur navigasi tetap mengikuti fungsi saat ini: bottom navigation di empat tujuan utama, tanpa bottom navigation pada form dan detail yang fokus.
- Tombol utama, tab aktif, navigasi aktif, dan focus ring memakai aksen cokelat yang sama.
- Kartu, badge, field, dialog, drawer, dan konten portal harus memakai token yang sama; portal Select/Dialog/Drawer tidak boleh kembali ke warna default di luar shell.

### Urutan dan perlakuan Beranda

Urutan yang disepakati tetap: sapaan → ringkasan wilayah kerja dan status kewajiban → enam pintasan → project kelolaan. Enam pintasan memakai kartu netral dan ikon cokelat seragam. Ikon dan warna status ringkasan harus berubah mengikuti keadaan; kondisi tanpa kewajiban tidak memakai ikon peringatan.

### Pekerjaan yang tersisa sebelum implementasi

1. Pindahkan warna, tipografi, spacing, radius, dan border target ke satu sumber token runtime yang digunakan oleh shell serta portal.
2. Hapus atau ganti nilai lokal yang bertentangan, termasuk warna indigo/ungu pada primary/active state, bobot font yang tidak dimuat, dan margin negatif khusus untuk menumpuk konten ke header.
3. Selaraskan badge terlambat, status Beranda, serta header/tab/tombol per kelompok route.
4. Tentukan nilai pasti untuk teks sekunder dan status, tinggi/radius tombol, intensitas shadow, serta istilah UI seperti Project/Proyek dan SPV/Supervisor.
5. Verifikasi pada viewport 360px, 390px, 448px, dan desktop; cek kontras, fokus, portal, loading, error, empty, dan safe area.


### Catatan penerapan

- Sumber token runtime: `src/workspaces/fields/site-manager/site-manager-tokens.css`; resep komponen bersama: `site-manager-standards.css`. Layout SM memuat keduanya bersama stylesheet halaman.
- Header charcoal, kanvas hangat, aksen cokelat, ikon pintasan netral, navigasi/tab/fokus aktif, kartu dan portal sudah menggunakan keluarga token yang sama. Warna kategori keuangan dibatasi pada grafik/legenda pada jalur halaman aktif.
- Bobot Inter 700 dimuat; CSS workspace diselaraskan ke 400/500/600/700, metadata minimum 12px, judul umum 24px dan judul form/detail 20px.
- Gutter 20px, padding kartu 16px, gap bagian 24px, radius kartu 16px. Pilihan implementasi untuk nilai yang sebelumnya terbuka: kontrol minimum 44px, aksi utama 48px, radius kontrol 12px, radius badge 8px, dan shadow tipis terpusat pada token. Istilah produk existing dipertahankan.
- Margin negatif tumpang tindih header Beranda/Laporan dihapus. Header form menggunakan grid full-width dengan gutter konten tanpa margin negatif.
- Kondisi Beranda tanpa kewajiban memakai centang dan warna sukses. Badge kewajiban yang sudah terkirim terlambat memakai merah dengan label terkirim tetap dipertahankan.
- Endpoint, izin, validasi, draft, unggahan, dan struktur tujuan navigasi tetap memakai implementasi existing.
- Pemeriksaan visual sempat berjalan memakai respons API uji di browser terisolasi; dihentikan atas permintaan pengguna. Tidak menggunakan atau mengubah data backend.


## 18. Loading SM yang konsisten — 14 Desember 2026

Status: diterapkan pada workspace SM. Tidak mengubah alur SPV, autentikasi, endpoint, query key, kebijakan cache, schema atau dependency.

### Struktur bersama

`ManagerWorkspaceFrame` dipakai oleh shell aktif dan preview pemeriksaan sesi, dengan lebar maksimum 448px, gutter/padding/safe area serta pembagian header yang sama. `manager-loading-route.ts` menjadi acuan route bagi shell dan skeleton. Konfigurasi navigasi bawah juga dibagi bersama, bukan diduplikasi.

`AuthBootstrapFallback` khusus SM menampilkan `SiteManagerBootstrapSkeleton` dalam tema SM sejak awal, menggantikan preview generik gelap. Preview bersifat statis: tidak ada data pengguna, link aktif, tombol atau request data halaman sebelum sesi diizinkan. `Suspense` membatasi pembacaan pathname/query pada Next.js Cache Components; selama metadata route belum tersedia, tampilkan frame kanvas SM sederhana tanpa skeleton generik yang berbeda.

### Pola skeleton

`ManagerLoadingContent` menyediakan pola Beranda, kartu daftar, transaksi, detail, Project, file, form, profil, bantuan dan ringkasan Keuangan. Satu pola dipakai ulang oleh halaman sejenis. `ManagerPageLoading` menyusun header/kontrol hanya bila menjadi tanggung jawab halaman tersebut, sehingga tidak menggandakan header shell.

- Beranda: ringkasan wilayah, enam pintasan, kartu Project.
- Laporan: tab/kontrol dan kartu daftar; preview banner Mendesak memakai komponen statis yang sama dengan halaman aktif, tanpa aksi sebelum sesi siap. Riwayat mengikuti query tab tanpa banner kewajiban.
- Laporan SPV: header/filter dan kartu daftar; detail SM/SPV memakai pola detail bersama.
- Keuangan: query tab/area menentukan preview ringkasan, transaksi atau detail area. Context awal dan summary tetap menggunakan pola yang sama; transaksi memakai placeholder thumbnail sederhana.
- Project/Drawing/Comms: header Kembali sesuai shell, pola daftar/detail/berkas yang dapat digunakan ulang.
- Form: skeleton dipakai saat draft dipulihkan; pemeriksaan konteks berikutnya tidak mengganti atau mereset isian pengguna.
- Profil: setelah identitas sesi tersedia, pemuatan penugasan hanya mengganti bagian penugasan; Bantuan memakai konten statis setelah sesi siap.

Placeholder memakai div/CSS, tanpa memuat gambar, chart engine, timer JavaScript atau API. Jumlah kartu/thumbnail dibatasi untuk mewakili layar, bukan seluruh data. Bentuk disesuaikan dengan keluarga halaman; isi dinamis dapat mengubah tinggi akhir. Preview auth menunda kemunculan bentuk lewat CSS 180ms agar fase sangat singkat tidak berkedip, tanpa menahan tampilnya data. Reduced motion mematikan pulse/fade. Placeholder dekoratif disembunyikan dari pembaca layar; status loading tetap diberi label.

### AsyncStateView dan refresh

`AsyncStateView` global tetap menjadi pengatur loading/error/empty/success; perubahan global hanya ekspor tipe props. `ManagerAsyncStateView` memasukkan skeleton SM dan status refresh tanpa melakukan fetching atau membuat cache sendiri. Komponen yang dipakai juga oleh Office dapat memilih `skeleton={false}` agar perilaku Office tetap menggunakan komponen global.

Initial load tanpa data memakai skeleton. Refetch dengan data pada query yang sama mempertahankan konten dan menampilkan indikator kecil tanpa menggeser konten. Gangguan jaringan/server sementara menampilkan data terakhir beserta keterangan pembaruan gagal dan retry. Penolakan 4xx selain timeout/rate limit, termasuk 401/403/404 dan akun nonaktif, mengganti data dengan error. Pergantian filter/identitas tetap mengikuti query key dan pembersihan cache existing; tidak menambahkan placeholder dari scope sebelumnya.

Verifikasi lengkap: [Revisi Loading SM](docs/REVISI-LOADING-SM-2026-12-14.md).


## 19. Splash setelah login manual SM — 14 Desember 2026

Alur tambahan yang disetujui: **login manual SM berhasil → splash konstruksi hitam → Beranda**. Form tetap memakai nomor HP/username dan kata sandi; contoh email, Flutter dan React Native pada prototipe tidak diterapkan.

### Brand dan animasi

Sumber animasi adalah `untuk cek hallmark/Geometric_Emblem_and_Typography_Intro_v3.lottie`. Asset publik turunan `public/animations/fields-construction.json` mempertahankan 500×500, 90 frame/30fps (3 detik), lapisan konstruksi dan divider. Emblem serta teks `Archi Studio` bawaan dihapus, berikut outline font yang tidak dipakai. Asset turunan berukuran 37.325 byte; file sumber tidak diubah.

Logo menggunakan **`/brand/archistudio-logo.webp`** yang sama dengan login. `AuthBrand` menjadi sumber markup bersama untuk logo, `a r c h i s t u d i o` dan caption `architecture studio & construction`. Posisi/ukuran splash merupakan varian terpisah, tanpa mengubah tampilan brand login.

Overlay hitam memenuhi viewport, dengan scene persegi terpusat berukuran maksimum 500px yang juga dibatasi tinggi layar. Konstruksi putih dimainkan sekali; logo asli muncul sekitar frame 28–38, wordmark mulai frame 52, dan caption menyusul. Sesudah event `complete`, tahan 600ms, lalu fade 200ms bila Beranda sudah selesai dimuat atau gagal.

### Lifecycle dan performa

`useLoginMutation.onSuccess` menyiapkan penanda untuk role Fields (`SITE_MANAGER` dan `SUPERVISOR`) melalui store shared. Penanda hanya ada dalam memori, terikat ID akun dan nomor generasi, tanpa storage/cookie baru. Layer berada pada komposisi root agar tidak putus saat redirect login → Beranda. Selesai, logout atau Back menghapus penanda; callback lama tidak dapat menghapus penanda login yang lebih baru. Tidak ada route splash atau history entry tambahan.

Reload, sesi aktif saat membuka aplikasi, navigasi biasa, login gagal dan login role Office (Owner/Admin) tidak memainkan animasi konstruksi ini. Mekanisme intro lama pada halaman login tidak diubah oleh penambahan ini.

`lottie-web` yang dipasang pengguna dimuat lewat dynamic import hanya ketika splash baru diperlukan. Asset JSON dilayani lokal, tanpa CDN runtime. Kesiapan sesi/Beranda dibaca melalui subscription cache existing (`useSyncExternalStore`), tanpa membuat observer query atau request baru. SM memakai query bootstrap SM; SPV memakai query Beranda SPV dan laporan terakhir yang sudah dijalankan halaman tersebut. Halaman di belakang overlay tetap menjalankan loading dan penanganan error existing.

Overlay melepas layar ketika animasi+jeda selesai dan Beranda settled. Batas total 8 detik (+ fade) memastikan pengguna tidak tertahan jika player atau jaringan macet; layar berikutnya memakai skeleton/error SM existing bila data belum siap. Bila asset gagal, tampilkan brand statis sebagai fallback. Reduced motion tidak memuat player/asset animasi dan melewati durasi animasi/jeda; tetap menunggu kesiapan halaman atau batas aman.

Konten di belakang diberi `inert` dan `aria-hidden` selama splash; scrolling dikunci dan dipulihkan saat selesai/cleanup. Overlay memiliki status aksesibel. Tidak mengubah autentikasi server atau izin akses.

Verifikasi dan batasnya: [Splash Login SM](docs/SPLASH-LOGIN-SM-2026-12-14.md).


### Penyesuaian visual splash — 14 Desember 2026

Seluruh fill/stroke konstruksi, slot warna dan RGB gradient divider kini putih; latar tetap hitam. Fade alpha asli pada highlight divider dipertahankan. Logo asli tetap pada posisi yang sama; divider naik dari y=320 ke y=240 pada scene 500×500, wordmark dari top 69% ke 52%, caption dari 80% ke 62%, sehingga jarak antarbagian brand lebih rapat. Durasi dan lifecycle login tidak berubah. Verifikasi tambahan: lima tes terkait lulus dan playback browser fixture diperiksa visual. Preview: workspace `output/sm-entry-splash-white/`.


### Refactor shared Fields — 14 Desember 2026

Splash putih pada latar hitam sekarang dipakai bersama oleh **SM dan SPV** setelah login manual berhasil. Implementasi bersama berada di `src/shared/components/auth/fields-entry/`, store di `src/core/auth/fields-entry.store.ts`, dan pemetaan kesiapan di `src/core/auth/use-fields-entry-readiness.ts`. Folder splash lama milik SM dipindahkan, bukan disalin; root layout menggunakan satu `FieldsEntryLayer`. Asset tunggal adalah `/animations/fields-construction.json`.

Penanda mencakup ID akun, role dan generasi. SPV tidak mengimpor modul SM, dan shared tidak mengimpor workspace. Query key Beranda SPV serta parameter laporan terakhir dipusatkan di core tanpa mengganti nilai cache key/parameter existing. Kesiapan SPV menunggu query Beranda dan laporan terakhir selesai atau gagal; kegagalan Beranda utama dapat langsung dilepas ke penanganan error halaman. Deadline 8 detik tetap berlaku. Visual, durasi, reduced motion, fallback, logout dan Back sama untuk kedua role.

Acuan implementasi/validasi terbaru: [Splash Shared Fields](docs/SPLASH-FIELDS-SM-SPV-2026-12-14.md). Catatan pengujian SM-only terdahulu tetap menjadi riwayat sebelum perluasan ini.


## 20. Pengiriman laporan Rutin dan Mendesak

| Tahap | Tampilan dan perilaku |
| --- | --- |
| Ringkasan SM | Modal existing berisi konteks, isi dan foto. Tombol Kirim Laporan; Batal kembali mengedit. |
| Unggah SM | Langsung layar penuh tema terang MD SM, Lottie konstruksi lokal, persentase, jumlah foto READY, byte terkirim/total file yang diketahui dan petunjuk tetap membuka aplikasi. Tidak ada kilasan form. |
| Saving SM | Tahan di bawah 100 persen sampai server memastikan tersimpan. Label menyimpan/memastikan; tombol batal dinonaktifkan, termasuk pada dialog batal yang sudah terbuka. |
| Belum pasti | Tampilkan Periksa hasil pengiriman; blok submit ulang sampai status dipastikan. Bila OPEN, tampilkan error belum tersimpan dan pertahankan foto READY untuk retry. |
| Sukses SM | ManagerReportSuccessOverlay khusus SM: animasi centang, latar terang, waktu server Asia/Jakarta, area dan jumlah foto. Tidak memakai/mengubah overlay sukses bersama Supervisor dan tidak auto-close. |
| Selesai/Back | Lepas history modal dan penjaga form, lalu Next router.replace('/fields/site-manager/reports'). Draft selesai dihapus; Back tidak membuka kembali form dengan ID pengiriman yang selesai. |

Ukuran berasal dari File.size sesudah persiapan/kompresi. Persentase berbasis event upload byte browser, berbobot ukuran file dan dibulatkan; bukan persentase transaksi DB/Drive final. Foto hasil pemulihan tanpa File lokal dihitung READY bila ada receipt, tetapi ukuran yang tidak diketahui tidak direkayasa. UI ini tidak menambah query API/DB untuk progres.

Visual unggah dan sukses terpisah dari splash login Fields. Lottie dimuat dinamis; reduced motion memakai ikon statis tanpa memuat player/asset, kegagalan animasi memakai fallback dan tidak menghalangi pengiriman. Dialog menangani fokus dan akses modal; form di belakang inert. CSS dibatasi kelas layar transfer SM.

Error validasi foto lokal diperiksa terhadap pilihan terkini, sehingga pesan Sertakan 1-20 foto tidak tertinggal setelah foto valid. Error server tidak dihapus hanya karena foto/caption berubah. SPV juga menghentikan pesan error langkah foto setelah semua foto valid. Tampilan sukses SPV dan alur edit langkah SPV lainnya tetap existing.

Spesifikasi kontrak dan verifikasi terbaru ada pada docs/05-api-contract.md dan docs/07-development-plan.md.
