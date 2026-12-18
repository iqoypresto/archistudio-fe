# 06 — Spesifikasi UI yang terpasang

## Tunggu seluruh folder project — 18 Desember 2026

Source pada `feat/storage-drive-folders-naming`, belum deploy. Setelah create menyimpan project, FE membuka detail dengan `ProjectStorageGate`: judul "Menyiapkan folder project", nama project, progres `n/7 folder siap`, spinner, dan tautan kembali ke daftar. Halaman kerja terbuka setelah seluruh tujuh scope READY. OWNER/ADMIN mengikuti izin create existing; status/tanggal bisnis tidak berubah.

Hook membaca GET `/office/projects/:id/storage-status`, interval 2 detik hanya saat PREPARING. READY membuka detail; ATTENTION meminta pemeriksaan pengelola. Koneksi gagal menampilkan Cek lagi (GET, tidak POST ulang). Setelah 60 detik tampil pesan proses lebih lama, tanpa membatalkan project. Refresh/membuka kembali URL melanjutkan pemeriksaan project yang sama. Pemantauan tidak menjalankan worker; worker hosting harus aktif terpisah. Pengukuran integrasi tiga project: 18,56–19,77 detik sampai siap, bukan SLA/pengukuran browser.

Tidak ada backup/role Developer baru. Endpoint tidak mengirim ID Drive. Progress memiliki label, teks perubahan memakai `role=status`, spinner dekoratif, dan tombol/tautan dapat dioperasikan dengan keyboard. Verifikasi browser dengan akun Owner belum dijalankan.

## Revisi akun dan daftar SPV — 15 Desember 2026

Acuan terbaru: [drawer profil, Laporan Harian dan Riwayat](REVISI-AKUN-LAPORAN-RIWAYAT-SPV-2026-12-15.md). Drawer akun bawah membuka Profil/Bantuan khusus SPV; navbar tetap existing. Laporan Tertunda memakai total respons server, kartu aktif Perlu Segera Dibuat dan antrean terkunci. DTO kewajiban menambah `requiredReportDate` dari server. Riwayat memakai kartu bertanggal/status/waktu kirim/Detail dengan pagination. Query detail SPV memaksa pemilik pada kondisi repository; daftar/penugasan tetap dari aktor sesi. Tidak ada endpoint atau schema baru.

## Standar visual dan daftar Laporan SPV — 15 Desember 2026

Laporan hanya menampilkan kewajiban yang belum dibuat, tanpa kartu Lihat laporan atau riwayat SUBMITTED. Riwayat/detail tetap menampilkan laporan terkirim milik SPV. Empty state kewajiban menjelaskan bahwa seluruh kewajiban telah dipenuhi dan laporan tersedia di Riwayat.

Tema SPV memetakan token khusus ke variabel umum primitive shared melalui `.supervisor-ui` pada shell/portal. Judul Plus Jakarta Sans, isi/kontrol/angka Inter, lantai teks 14 px, target sentuh 48 px, radius 12/16/32 px dan satu overlap panel. Warna Belum Dikirim = bahaya, Terlambat = peringatan. Overlay sukses SPV tetap gelap; overlay SM tetap miliknya sendiri. Kalender menjaga target 48 px melalui scroll lokal pada modal sempit. Rincian implementasi dan verifikasi: [laporan perubahan](PENYELARASAN-DESAIN-DAN-KEWAJIBAN-SPV-2026-12-15.md).

Rincian visual dan alur workspace SPV tersedia pada [Design MD Supervisor](../DESIGN-SUPERVISOR.md), berdasarkan implementasi dan verifikasi 15 Desember 2026. Dokumen tersebut memisahkan implementasi, standar yang disepakati, serta pekerjaan terbuka; kontrak lintas sistem tetap dibaca bersama PRD dan API aktif.

## Navigasi laporan harian SPV - 14 Desember 2026

Berlaku pada WORK (Ada Pekerjaan) dan NO_WORK (Tidak Ada Pekerjaan) dalam satu alur Keterangan -> Foto -> Konfirmasi -> Unggah -> Simpan -> Sukses.

| Aksi | Hasil |
| --- | --- |
| Batal/Back dari konfirmasi kirim | Tutup konfirmasi dan tetap di review; belum upload/submit. |
| Kirim laporan | Tutup konfirmasi lalu unggah, tanpa dialog keluar otomatis. |
| Back saat upload | Buka satu dialog batal; Tetap di sini menutupnya dan upload berlanjut. Tidak ada abort/DELETE/draft reset dari pilihan Tetap di sini. |
| Back saat saving/unknown | Tampilkan informasi menunggu hasil, tanpa pembatalan simpan. Status belum pasti diperiksa sebelum retry. |
| Back pada modal caption/sheet | Tutup lapisan teratas, tanpa dianggap pembatalan pengiriman. |
| Sukses/batal terkonfirmasi | Lepas history form lalu replace ke daftar laporan; Back berikutnya tidak membuka kembali form yang selesai. |

Selama unggah/saving SPV, spinner diganti ilustrasi folder laporan dari lampiran pengguna, dengan judul tahap, persentase, jumlah foto terunggah, bar progres dan ukuran bila diketahui. Pesan tetap terlihat: "Tetap di halaman ini sampai laporan terkirim" dan "Jangan tekan Kembali, tutup aplikasi, atau kunci layar. Pastikan koneksi internet tetap tersambung."

Status layar hanya menyatakan dijaga menyala ketika wake lock benar-benar diperoleh; jika tidak, tampilkan pengingat menjaga layar tetap menyala. Fallback ikon statis berlaku saat reduced motion/player gagal. Penyimpanan tetap menunggu konfirmasi server; ikon sukses hanya dipakai setelah hasil tersimpan dipastikan. Unknown/failed tetap menampilkan pemeriksaan status/retry existing. Perubahan visual khusus laporan harian SPV, bukan keuangan atau SM.

Penjaga keuangan tetap mandiri. Review biaya dapat dibatalkan; Back pada date picker/viewer menutup modal, Back form kotor meminta konfirmasi, dan Lanjut mengisi tidak memunculkan ulang dialog. Saat unggah/simpan, Back tidak membatalkan catatan. UI sukses SM dan alur upload SM tetap existing.

## Alur aktif SM Rutin/Mendesak dan validasi foto Fields - 14 Desember 2026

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

## Perubahan schema dan seed — 13 Desember 2026

Lihat [PERBAIKAN-SCHEMA-DAN-SEED-2026-12-13.md](PERBAIKAN-SCHEMA-DAN-SEED-2026-12-13.md) untuk keputusan terbaru. Lokasi per laporan harian dan ReportUnlock dikeluarkan dari source/schema target; lokasi proyek tetap ada. Seed baru melakukan reset tabel aplikasi secara eksplisit dan memakai username role. Generate, migrasi, seed, dan validasi constraint baru belum dijalankan serta menunggu persetujuan pengguna. Catatan lama di bawah bersifat historis bila bertentangan dengan perubahan ini.


## Implementasi SM — 10 Desember 2026

Paket SM telah diimplementasikan pada branch lokal `feat/site-manager-e2e` BE/FE. [IMPLEMENTASI-SM-E2E-2026-12-10.md](IMPLEMENTASI-SM-E2E-2026-12-10.md) adalah sumber status terbaru: kode fitur, DTO/schema, tampilan berbasis prototipe dan bukti tes. Migrasi diuji pada PostgreSQL dummy lokal; belum diterapkan ke database aplikasi. Belum commit/push/deploy. Server FE/BE audit dihentikan atas permintaan pengguna.

[Rancangan awal](RANCANGAN-PERBAIKAN-SM-2026-12-10.md) dan [template XLSX dua sheet](references/site-manager/Laporan_Pengeluaran_SM_ArchiStudio_Efektif.xlsx) tetap tersimpan. Catatan baseline lama tentang XLSX/akses susulan yang belum diputuskan digantikan oleh delta SM ini; fakta dan gate SPV/Office lain tetap berlaku. Shared hanya disentuh untuk kebutuhan lintas modul yang disebutkan pada laporan implementasi.

Sumber route adalah `fe/src/app`; route group `(auth)`, `(office)`, `(fields)` tidak menjadi bagian URL. FE memakai shell Office, Supervisor, dan Site Manager terpisah. Respons BE menentukan isi daftar, filter, urutan, status, jumlah dan kewajiban; FE hanya menampilkan, mengumpulkan input dan mencegah aksi yang jelas belum boleh sebagai bantuan UX. Seluruh larangan diulangi BE.

| Surface | URL utama | Isi saat ini |
| --- | --- | --- |
| Umum | `/login` | Form login, CSRF/cookie; bootstrap profil `/auth/me`. |
| Office | `/office/dashboard`, `/office/projects`, `/office/projects/[projectId]`, `/office/archive`, `/office/members` | Ringkasan BE, daftar/detail proyek dan area, arsip, manajemen akun. |
| Office | `/office/reports`, `/office/reports/[reportId]`, `/office/site-manager-reports` | Baca laporan dan ekspor PDF sesuai izin. |
| Office | `/office/projects/[projectId]/drawings`, `document-out`, `document-in/reports/{daily,monthly}`, `comms/{in,out}` | Dokumen, drawing, komunikasi dan konteks proyek. |
| Office | `/office/finance`, `/office/hr/freelance/payment`, `/office/hr/agent/payment` | Expense dan pembayaran sesuai role. Ekspor expense berupa CSV. |
| Supervisor | `/fields/supervisor/home`, `projects`, `reports`, `reports/new`, `reports/[reportId]`, `history`, `finance` | Home/daftar berbasis BE, form laporan, foto, riwayat, expense. Form memandu tanggal tertua dari obligation BE. |
| Site Manager | `/fields/site-manager/home`, `projects`, `reports`, `reports/new`, `reports/[reportId]`, `history`, `supervisor-reports`, `finance` | Kewajiban weekly, laporan urgent, baca laporan SPV dalam area aktif, expense. |

Halaman `page.tsx` menghubungkan URL ke komponen workspace. Hook React Query mengambil data lewat API client `src/core/api/http-client.ts` dan modul API fitur. Draf laporan SPV dapat tersimpan di `sessionStorage` agar formulir pulih; itu bukan token auth. `AuthBootstrap` mengarahkan role ke shell yang sesuai. UI tidak boleh menyimpulkan keterlambatan dari jam browser sebagai keputusan akhir.

Dokumen desain layar lama seperti `supervisor-mobile-redesign-plan.md` dan `login-splash-motion.md` mencatat keputusan visual pada masanya. Gunakan route dan alur pada dokumen ini bila path lama seperti `/field/*` muncul di catatan lama. Audit visual responsif/aksesibilitas melalui browser nyata belum dilakukan pada pekerjaan sinkronisasi dokumen ini.

## Shell, navigasi, dan state umum

`app/layout.tsx` memuat style/provider; `(auth)` memakai tampilan login; `(office)` memakai shell navigasi Office; `(fields)` membagi layout Supervisor dan Site Manager. `AuthBootstrap` menahan konten saat `/auth/me` masih berjalan, lalu mengarahkan pengguna ke home role yang sesuai. URL Office utama `/office/*`, SPV `/fields/supervisor/*`, SM `/fields/site-manager/*`; route group dalam tanda kurung bukan URL.

Layar data sebaiknya mengomunikasikan empat keadaan: memuat, gagal (dengan retry), kosong, dan berisi. Banyak komponen saat ini memakai `AsyncStateView` atau fallback khusus. Itu adalah panduan presentasi, bukan alasan FE mengganti filter/status BE. Pengguna yang menerima `401` terminal keluar dari shell setelah cache privat dibersihkan. Akses `403` harus terlihat sebagai penolakan, bukan daftar kosong palsu.

## Rincian halaman Office

| URL/kelompok | Data dan tindakan | Keputusan BE yang dipakai UI |
| --- | --- | --- |
| `/office/dashboard` | Ringkasan proyek/area, status laporan, kedisiplinan SPV; pilihan filter/search | KPI, statusFilter, tier dan hasil urut/filter dari endpoint dashboard. |
| `/office/projects`, `/office/projects/[projectId]` | Daftar/detail, area, assignment, lifecycle project | Role mutasi, assignment aktif dan riwayat, eligibility proyek dari BE. |
| `/office/archive` | Kelompok project arsip dan jumlah | Status arsip, tahun/kelompok dan total dari BE; FE tidak membangun ulang hitungan. |
| `/office/projects/[projectId]/drawings` | Daftar, cari, arsip drawing | Hasil pencarian/status arsip dari BE, aksi mutasi Owner. |
| `/office/projects/[projectId]/document-out` | Daftar dan unggah Quotation/BAST/Invoice | Otorisasi Owner dan validasi file di BE. |
| `/office/projects/[projectId]/comms/in`, `/comms/out` | Komunikasi masuk/keluar, lampiran dan filter | Direction, pencarian, urutan dan scope dari BE. |
| `/office/projects/[projectId]/document-in/reports/daily`, `/monthly` | Akses laporan dalam konteks proyek | Filter laporan dan PDF di BE. |
| `/office/reports`, `/office/reports/[reportId]` | Daftar/detail, foto, export PDF laporan/rentang | Data laporan, late/status, halaman dan hak baca dari BE. Tidak ada tombol revisi laporan aktif. |
| `/office/site-manager-reports`, detail | Daftar dan detail laporan weekly/urgent SM | Isi dan foto dari BE tanpa approval tambahan. |
| `/office/finance` | Daftar/rekap expense, ekspor | Ringkasan dan izin dari BE; tombol menyimpan `.csv`, bukan `.xlsx`. |
| `/office/members` | Pengelolaan akun dan status aktif | Disable/reset/role dilakukan BE; UI tidak menentukan apakah sesi lain masih sah. |
| `/office/hr/freelance/payment`, `/office/hr/agent/payment` | Pembayaran/cicilan/catatan | Endpoint Owner saja; admin tidak boleh diberi akses lewat UI. |

## Rincian halaman Supervisor

| URL/kelompok | Perilaku UI | Kontrak akhir |
| --- | --- | --- |
| `/fields/supervisor/home` | Ringkasan tugas/area dan tautan tindakan | Data home dari BE, bukan hitungan kewajiban FE. |
| `/fields/supervisor/projects`, detail, drawing, comms | Baca proyek/area dan lampiran dalam scope | BE menolak area di luar assignment. |
| `/fields/supervisor/reports` | Daftar kewajiban dan riwayat, filter/status | BE menyediakan `my-obligations`, status, paginasi dan tanggal tertua. |
| `/fields/supervisor/reports/new` | Form laporan WORK/NO_WORK, foto, review dan konfirmasi; tombol untuk tanggal berikutnya dapat nonaktif | Submit selalu dicek BE: satu area aktif, tanggal sah, foto, urutan tertua, late 17 WIB. Draf `sessionStorage` hanya membantu pulih form. |
| `/fields/supervisor/reports/[reportId]`, `/history` | Detail, galeri foto, daftar laporan lampau | BE memverifikasi scope file/detail. Tidak ada edit/revisi laporan. |
| `/fields/supervisor/finance` | Catat pengeluaran dengan bukti, lihat daftar dan ringkasan mingguan | BE memvalidasi nominal/kategori/area; SPV tidak mengekspor. |

Jika tanggal tertua melewati cutoff, label UI harus mengatakan **terlambat tetapi tetap dapat dikirim**. Jika user mencoba tanggal berikutnya, FE dapat menonaktifkan tombol namun BE tetap wajib mengembalikan `PREVIOUS_REPORT_REQUIRED` pada request langsung. Jam browser tidak menjadi sumber kebenaran status.

## Rincian halaman Site Manager

| URL/kelompok | Perilaku UI | Kontrak akhir |
| --- | --- | --- |
| `/fields/site-manager/home`, `/projects`, detail | Ringkasan dan beberapa area penugasan | Scope area dari BE. |
| `/fields/site-manager/reports`, `/history` | Kewajiban weekly, riwayat weekly/urgent, label deadline WIB | BE menghitung kewajiban mingguan termasuk minggu lampau. |
| `/fields/site-manager/reports/new`, detail | Pilih weekly atau urgent, blok teks/poin dan foto berketerangan | Weekly menerima `weekStart`, satu per area/minggu; urgent bebas waktu, tidak memenuhi weekly. |
| `/fields/site-manager/supervisor-reports`, detail | Baca laporan harian SPV termasuk foto terdahulu di area yang masih aktif | BE memeriksa assignment aktif pada area; tidak menunggu approval. |
| `/fields/site-manager/finance` | Lihat expense area berizin, ringkasan dan ekspor | BE memakai scope expense tersendiri; unduhan `.csv`. |

Contoh label: weekly untuk Sabtu 5 Desember yang dikirim Senin 7 Desember tetap berada pada minggu yang mulai Senin 30 November dan tampil terlambat. UI boleh menunjukkan tanggal jatuh tempo, tetapi nilai `late` dan kewajiban tetap berasal dari BE.

## Batas desain dan verifikasi visual

Dokumen ini mendeskripsikan route/alur yang ada di source. Ukuran target sentuh, kontras, safe area, responsivitas nyata, pembaca layar dan perilaku offline perlu diperiksa pada browser/perangkat. Hasil test Node dan build halaman tidak mengukur kualitas visual. Perubahan visual baru sebaiknya dicatat dengan screenshot, route, viewport dan hasil uji manual.

## Penyesuaian unggah dan sesi privat — 9 Desember 2026

Form SPV mempertahankan summary langkah 3 dan satu modal kirim. Tidak menambah revisi/approval/konfirmasi lain. Pilihan baru maksimal 15 foto JPG/JPEG/PNG/HEIC/HEIF; input accept eksplisit. JPEG/PNG memakai kompresor browser existing, HEIC dikirim untuk konversi BE dan dapat menampilkan placeholder sebelum tersedia JPEG. HEIC sumber >5 MiB ditolak awal. Dua worker upload membatasi request; completion menunggu validasi/normalisasi sebelum foto dianggap siap.

Draft sessionStorage memakai userId+area+tanggal serta payload userId. Key lama tidak dipulihkan lintas akun. Logout/auth terminal/pergantian user memusatkan penghapusan draft/cache/URL lokal dan abort upload; generation guard mengabaikan hasil async sesi lama. Event storage menyiarkan logout ke tab lain. Menghapus access/refresh cookie saja tidak cukup untuk membersihkan state formulir privat.

Dashboard Owner menjalankan `useOwnerMaintenance` sesudah data utama siap, pada requestAnimationFrame terpisah. Request POST memakai CSRF; error diabaikan untuk menjaga dashboard. Admin tidak memicu maintenance. Tidak dibuat halaman/role Developer; gagasan itu hanya catatan tim.

Ekspor PDF tetap backend: gambar preview browser tidak menjadi sumber langsung PDF. FE menunggu Blob (timeout 75 detik), memperlihatkan error ekspor ketika sumber gagal dan memberi pengguna kesempatan memperkecil rentang atau mencoba kembali. Cache PDF sumber sama berada privat di backend. Skenario browser masih **belum dijalankan**, lihat [UM-01–UM-15](UJI-MANUAL-UPLOAD-LAPORAN-2026-12-09.md).

## Delta layar SPV — 9 Desember 2026

- Home: Ringkasan Laporan selama penugasan aktif; label Tepat Waktu/Terlambat/Belum Dikirim, angka dari BE.
- Reports list: tanpa filter, refresh/pagination tetap. Riwayat mempertahankan filter dan memakai AsyncStateView.
- Reports new: status selebar thumbnail, caption pada PhotoCaptionDialog (foto utuh, textarea, simpan/batal). Viewer SPV juga dipakai bukti keuangan dan gambar project.
- Detail riwayat: tombol kembali konten dihapus; header back tetap.
- Finance: SupervisorPageLayout; chart/total tengah, rincian kiri, kartu kategori, info dan bukti bertema SPV. Area/minggu/page berada dalam URL.
- Route baru `/fields/supervisor/finance/new`: form satu halaman, project/area readonly, kategori/tanggal/nominal/keterangan/bukti; sukses kembali ke minggu transaksi. Tanpa stepper.
- AsyncStateView memakai skeleton per konten, termasuk finance/form/project/detail/files/history. Auth bootstrap tidak membuat skeleton navigasi bawah; shell mempertahankan navigasi saat loading data.
- Token portal pada `supervisor-ui.css`; Dialog/Select/Sheet SPV memakai tema tersebut. RadioGroup/Progress menggunakan Base UI dalam direktori shadcn existing.

Lihat [uji manual](UJI-MANUAL-SPV-2026-12-09.md); pemeriksaan visual/browser dan SM 15 foto belum dijalankan agen.

## Perapian lanjutan SPV

Home tanpa catatan penjelas dan ikon metrik. Foto tanpa placeholder caption kosong; caption ada maksimal dua baris. Finance memakai kartu project/area, tanpa judul/info tambahan. Form baru memiliki padding ekstra, input rupiah dengan separator tampilan, picker foto yang jelas, serta modal konfirmasi dan animasi uploading/saving/success/failed. Nilai uang tetap digit integer pada RHF/API. Success hanya setelah save BE; setelah animasi sukses 1,4 detik otomatis membuka riwayat keuangan pada minggu dan area catatan. Reduced motion aktif.

## SPV — tanggal dan navigasi form

Tiga picker memakai SupervisorDatePicker DD/MM/YYYY (API ISO). Back menutup overlay atau meminta konfirmasi meninggalkan form berisi data. Bukti pengeluaran 1–10 dengan status per foto. Input file hidden tidak mengambil lebar halaman. Lihat [IMPLEMENTASI-TANGGAL-BACK-DAN-10-BUKTI-SPV-2026-12-09.md](IMPLEMENTASI-TANGGAL-BACK-DAN-10-BUKTI-SPV-2026-12-09.md).

## Delta UI SM sesuai prototipe pengguna

Empat tab; Beranda dengan header indigo–ungu, kartu ringkasan dan menu 3×2; Laporan dengan pil Kewajiban/Riwayat dan filter; form Keterangan → Foto → Konfirmasi; Keuangan dengan donut/agregasi server; Project/Drawing/Comms/Akun/Bantuan khusus workspace SM. Primitive shadcn dan portal bertema lokal SM; Office/SPV tidak diubah temanya. Tampilan terakhir disesuaikan dari source HTML; pengecekan browser dihentikan sesuai permintaan pengguna.


## Addendum — Revisi Keuangan SM, 13 Desember 2026

Route `/fields/site-manager/finance` mengikuti desain SM bagian 17 dengan tab default Ringkasan. Ringkasan proyek seluruh area berizin terpisah dari filter Transaksi. Detail area memakai `detailAreaId` pada URL, header fokus dan tanpa navigasi bawah. Viewer bukti mendukung panah/swipe/zoom serta navigasi transaksi dalam halaman aktif dengan batas dinyatakan eksplisit.

State URL: `projectId,weekStart,tab,detailAreaId,areaId,category,sortBy,page`. Ganti project/minggu mereset detail/filter/sort/page; filter/sort mereset pagination. Context dan summary memakai minggu Senin–Minggu yang sama. Total/count/persentase/kontribusi memakai agregat server termasuk area nol. Nama SPV mengikuti pembuat transaksi; area nol tidak diklaim belum melapor.

Ekspor Ringkasan = seluruh area berizin project/minggu; Transaksi = scope filter; Detail = area/minggu. Konfirmasi menunjukkan scope dan jumlah lintas halaman. Modul membaca dan ekspor tanpa status pemeriksaan/klarifikasi. Loading/error/empty/success dipisah; kegagalan tidak disamarkan sebagai Rp 0.

Spesifikasi lengkap: FE `DESIGN-SITE-MANAGER.md` bagian 10. Verifikasi: `docs/REVISI-KEUANGAN-SM-2026-12-13.md`.


## Addendum — Loading SM, 14 Desember 2026

Loading SM menggunakan frame shell/navigasi/metadata route bersama dari auth sampai halaman aktif. Preview awal mengikuti tema SM; pola konten dipakai ulang pada fallback route/Suspense dan adapter `ManagerAsyncStateView` yang tetap memakai `AsyncStateView` global. Route/query tab dan detail area menentukan keluarga skeleton; header shell tidak digandakan.

Tidak ada data halaman atau kontrol aktif sebelum sesi diizinkan. Pembacaan pathname/query runtime memakai batas Suspense; fallback awal berupa frame SM sederhana. Bentuk loading menggunakan CSS tanpa gambar/API/timer baru, serta mengikuti reduced motion. Form tidak direset selama pengecekan konteks.

Refetch pada query yang sama mempertahankan data disertai indikator. Kegagalan sementara menampilkan notice/retry; penolakan izin, akun nonaktif, record hilang atau request 4xx nonsementara mengganti konten dengan error. Tidak mengambil placeholder dari filter/scope sebelumnya atau mengubah query key/cache existing.

Spesifikasi rinci: `fe/DESIGN-SITE-MANAGER.md` bagian 18. Hasil verifikasi: `docs/REVISI-LOADING-SM-2026-12-14.md`. Implementasi ini khusus SM; tidak mengubah kontrak backend atau alur SPV.


## Addendum — Splash setelah login manual SM, 14 Desember 2026

Alur manual SM: login sukses → overlay hitam konstruksi 3 detik + brand login asli → tahan 600ms → fade 200ms ke Beranda yang dimuat di belakang. Jika Beranda belum selesai, tunggu sampai settled atau deadline 8 detik. Player gagal memakai brand statis; deadline melepas overlay ke skeleton/error existing. Reduced motion tidak memuat player/asset atau menunggu durasi animasi/jeda.

Penanda hanya dalam memori, terikat role SITE_MANAGER/ID akun/generasi login; tidak ada route/history entry tambahan. Reload, sesi aktif, login gagal, login role lain dan navigasi biasa tidak memainkan intro konstruksi. Back/logout menghapus penanda. Splash tidak mengganti guard autentikasi atau menambah request Beranda.

Logo `/brand/archistudio-logo.webp`, wordmark dan caption dari login berbagi komponen AuthBrand. Emblem/teks bawaan `.lottie` diganti; form login tetap nomor HP/username. Player lottie-web dipasang pengguna dan dimuat dinamis, asset JSON lokal. Acuan detail: FE `DESIGN-SITE-MANAGER.md` bagian 19; verifikasi: `docs/SPLASH-LOGIN-SM-2026-12-14.md`.


## Addendum — Splash shared Fields SM/SPV, 14 Desember 2026

Perluasan keputusan pengguna: splash konstruksi setelah login manual kini berlaku untuk **SM dan SPV**, menggunakan satu komponen/player/CSS di shared, satu asset `/animations/fields-construction.json` dan satu store penanda core yang terikat ID akun/role/generasi. Tidak ada dependensi SPV ke SM atau shared ke workspace.

Kesiapan dibaca dari cache tanpa query/request baru: SM memakai bootstrap SM; SPV memakai Home SPV dan laporan terakhir. Query key/parameter SPV existing dipusatkan tanpa perubahan nilainya. Kegagalan membuka penanganan error halaman, dengan deadline 8 detik untuk request yang tidak selesai.

Visual putih/hitam, jarak brand, durasi 3 detik + jeda/fade, reduced motion dan fallback dipertahankan. Reload/sesi aktif/login gagal/role Office tidak memutar intro; Back/logout membersihkan penanda. Ketentuan SM-only/pengecualian SPV dalam addendum sebelumnya menjadi catatan historis. Acuan terbaru: `docs/SPLASH-FIELDS-SM-SPV-2026-12-14.md`.


### Perbaikan filter Fields SM/SPV — 14 Desember 2026

Header, navigasi, tab dan input/filter tetap mounted saat hasil query berubah. Pagination/search pada scope sama memakai hasil sebelumnya dengan status pembaruan dan aksi hasil sementara dinonaktifkan. Pergantian project/area/minggu membatasi skeleton pada data terkait. Scope dibandingkan eksplisit di hook, tanpa placeholder global atau perubahan izin server. Keuangan SM memisahkan context/summary/list; SPV mempertahankan kontrol periode tanpa remount area/minggu. Lihat `PERBAIKAN-FILTER-SM-SPV-2026-12-14.md` pada docs root/frontend untuk rincian dan verifikasi.


### Pemeriksaan sesi global — 14 Desember 2026

Scope root dan guest menggunakan `SessionCheckView` shared: logo asli, wordmark dan tagline ArchiStudio di tengah latar charcoal, responsif dan reduced-motion. Tidak memakai skeleton/titik/spinner pada entry global atau durasi animasi wajib. Intro sebelum form Login digabungkan ke pemeriksaan sesi ini; splash konstruksi setelah login Fields tetap terpisah. Sesi aktif menuju workspace role, 401 menuju Login, kegagalan jaringan/server menampilkan retry. Rincian dan verifikasi: `archive/2026-12/PEMERIKSAAN-SESI-GLOBAL-2026-12-14.md`.

---

## Addendum `CR-03` & `CR-04` — Laporan Keuangan Office Periode Fleksibel & Hardening Office Surface (14 Desember 2026)

### 1. `/office/finance` (Laporan Keuangan Office)
- **Filter Periode Terpadu:** Segmented control `Harian` | `Mingguan` *(default)* | `Bulanan` beserta navigator tanggal (`<` / `>`, input date/month, dan tombol `Periode Ini`), dropdown Proyek memuat semua status (`BERJALAN`, `PERSIAPAN`, `SELESAI`, default memilih `BERJALAN` pertama), serta filter sekunder `Area`, `Kategori`, `Urutkan` (`Terbaru`, `Terlama`, `Nominal Tertinggi`), dan `Reset`.
- **Sinkronisasi Kedua Section & Ekspor:** Perubahan filter langsung menyinkronkan **Section Atas** (Total Pengeluaran, Jumlah Transaksi, Rentang Aktif, Diagram Rincian Kategori) dan **Section Bawah** (Riwayat Pengeluaran + reset pagination ke halaman 1), serta kedua tombol ekspor (**Ekspor CSV** dan **Ekspor XLSX**).
- **4 Async States & Layout:** Kedua section dibungkus `CachedAsyncStateView` (tidak menampilkan `Rp 0` palsu saat loading/error); multi-foto bukti ditampilkan ringkas tanpa overflow horizontal; progress bar kategori dilengkapi atribut ARIA `role="progressbar"`.

### 2. Hardening Office Surface (`CR-04`)
- `AuthBootstrap` menyelesaikan sinkronisasi user sebelum membuka `OfficeRouteGuard` sehingga hard reload/direct URL ke semua halaman Office tidak me-redirect ke dashboard.
- Standar WCAG 2.1 AA: kontras `--ring` ≥ 3:1, tombol `"Lunasi sisa"` kontras ≥ 4.5:1, baris anggota nonaktif tidak menurunkan kontras di bawah 4.5:1, skip-to-content link, tidak ada nested `<main>` di `ProjectFilePreviewDialog`, seluruh input search/textarea memiliki `aria-label`, touch target mobile ≥ 44px (`min-h-11`), dan fallback `alt` foto dokumentasi.
- Seluruh form tanggal default Office memakai zona waktu bisnis WIB (`getTodayInJakarta()`), bukan tanggal UTC.

---

## Addendum `CR-05` — Penyelarasan HR Freelance & Komponen Select Office (16 Desember 2026)

- **`/office/hr/freelance/payment`:** Disamakan penuh dengan `/office/hr/agent/payment` menggunakan workspace kontrak terpadu (`AgentPaymentWorkspace payeeType="FREELANCE"`): berbasis kontrak, cicilan dengan bukti transfer wajib, tombol `"Lunasi sisa"`, tanpa edit pencatatan (hanya **Void** beralasan + toggle tampilkan void), dan panel **Catatan Pribadi Owner** per subjek. Nomor HP bersifat opsional dan ditampilkan sebagai `"-"` apabila belum diisi.
- **Standarisasi `<Select>` Office Surface:** Seluruh filter & form Office (termasuk `/office/finance`) memakai komponen shadcn/ui `<Select>` seragam mengikuti `DashboardFilterBar` (`SelectTrigger` `h-11 bg-surface text-sm sm:h-9 sm:text-xs`, `<SelectContent alignItemWithTrigger={false}>`, dan label eksplisit pada `<SelectValue>`), tanpa elemen `<select>` native.

## Revisi SPV - Keuangan, pagination dan loading (15 Desember 2026)

Acuan terbaru: [laporan revisi Keuangan, pagination dan loading](REVISI-KEUANGAN-PAGINATION-LOADING-SPV-2026-12-15.md). Empat daftar utama SPV serta daftar periode memakai pagination hanya saat total melebihi take, rata tengah, tanpa ringkasan jumlah. Refresh cache tidak menambah baris dalam layout; skeleton mengikuti susunan data, sementara kontrol statis tetap tersedia. Keuangan memakai donut, drawer pilih minggu, baris transaksi menuju detail pengeluaran dan viewer bukti gelap. Detail pengeluaran adalah halaman anak tanpa profil/navigasi bawah. Tidak mengubah tampilan SM/Office.

---

## Addendum `CR-06` — Penyempurnaan E2E Office Surface & Penghapusan Archive Project (17 Desember 2026)

> **Cakupan Ketat:** Hanya berlaku pada surface Internal Office (`/office/*`, role `OWNER` & `ADMIN`). **0 perubahan** pada route group `(fields)` (`SUPERVISOR` / `SITE_MANAGER`).
> **Sistem Visual & Aksesibilitas:** Mematuhi token `:root` Obsidian Monochrome (`src/app/globals.css`), Hallmark *The Floor* (`--scope app`: seluruh warna/font lewat token CSS, tanpa `transition-all`, tanpa label/heading `uppercase tracking-wider` pada elemen yang disentuh, `:focus-visible` ring aktif, angka memakai `tabular-nums`), dan WCAG 2.1 AA (kontras teks/ikon ≥ 4.5:1, touch target ≥ 44×44px / `min-h-11` atau `size-11` di mobile dan ≥ 32–36px / `h-8`–`h-9` di desktop, `aria-label` + `title` wajib pada setiap tombol ikon).

### 1. `[CR-06.1]` Penamaan & Alur Batal Pembayaran HR (Agent & Freelance)
- **Route & Komponen Terdampak:** `/office/hr/agent/payment`, `/office/hr/freelance/payment` (`AgentPaymentWorkspace`, `AgentInstallmentList`, `AgentInstallmentRow`, `AgentCancelPaymentDialog` [rename dari `AgentVoidPaymentDialog`], `agent-payment.types.ts`, `agent-payment.validation.ts`).
- **Kontrak API & Status:** Enum `AgentPaymentEntryStatus` menjadi `"ACTIVE" | "CANCELLED"`. Query daftar cicilan memakai `includeCancelled?: boolean`. Mutasi pembatalan memakai `POST /api/v1/office/hr/{agents|freelancers}/:agentId/payments/:paymentId/cancel` (tangani error `AGENT_PAYMENT_ALREADY_CANCELLED` via toast `sonner` + refetch).
- **Standar Copy & Elemen UI (0 istilah "Void"):**
  - Segmented filter di `AgentInstallmentList`: `ariaLabel="Filter status transaksi pembayaran"`, opsi `"Transaksi Aktif"` (`ACTIVE_ONLY`, default) | `"Semua (+ Dibatalkan)"` (`ALL`).
  - Status baris di `AgentInstallmentRow`: `status === "CANCELLED"` → `StatusIndicator tone="muted"` berlabel **`"Dibatalkan"`** + nominal `line-through text-text-muted`; `status === "ACTIVE"` → `StatusIndicator tone="success"` berlabel **`"Tercatat"`**.
  - Alasan pembatalan di `AgentInstallmentRow`: tampilkan `Alasan pembatalan: {reason}` (`text-xs text-status-danger-fg`, menyesuaikan field DTO BE).
  - Tombol aksi baris aktif: `variant="outline"`, ikon `Ban`, teks **`"Batal Pembayaran"`**, `h-11 sm:h-9`, `border-status-danger-fg/30 text-status-danger-fg hover:bg-status-danger-bg`.
  - Dialog konfirmasi (`AgentCancelPaymentDialog`):
    - Judul: **`"Batal Pembayaran {Agent|Freelance}"`**.
    - Deskripsi: menampilkan nominal terformat (`formatRupiahBigInt`) dan tanggal bayar (`formatIdDate`), menjelaskan transaksi ditandai dibatalkan (tidak dihapus permanen) dan sisa kontrak dihitung ulang otomatis.
    - Field alasan wajib (Zod: `trim().min(3).max(500)`): label `"Alasan Pembatalan *"`, textarea `id="cancel-reason"`, error inline `text-xs text-status-danger-fg`.
    - Footer: tombol sekunder `"Kembali"` + tombol destruktif **`"Konfirmasi Batal Pembayaran"`** (`"Memproses..."` saat submitting, `h-11 sm:h-9`).
- **4 Async States:** Tetap dibungkus `AsyncStateView` pada daftar cicilan (`Loading` skeleton, `Empty` `"Belum ada riwayat pembayaran"`, `Error` + retry, `Success` + toast `sonner` `"Pembayaran berhasil dibatalkan."`).

### 2. `[CR-06.2]` Pemformatan Nominal Langsung di Dalam `<Input>` (HR Kontrak & Cicilan)
- **Komponen Terdampak:** `AgentContractFormModal.tsx` (`Nilai Kontrak (Rp) *`) dan `AgentInstallmentFormModal.tsx` (`Nominal Dibayarkan (Rp) *`).
- **Perilaku Input & Validasi:**
  - Nilai yang ditampilkan di dalam `<Input type="text" inputMode="numeric">` diformat otomatis dengan pemisah ribuan titik lokal Indonesia (`"25.000.000"`, `"5.000.000"`), dengan kelas `h-11 tabular-nums sm:h-9 sm:text-xs`.
  - Placeholder disesuaikan berformat titik: `"Contoh: 25.000.000"` (kontrak) dan `"Contoh: 5.000.000"` (cicilan).
  - **Hapus total** baris ekstra `<p>Pratinjau: Rp ...</p>` di bawah input pada kedua modal.
  - Nilai internal di React Hook Form, validasi Zod (`normalizeRupiahDigits`), dan payload API tetap berupa **string digit integer murni** tanpa titik/prefix (contoh `"25000000"`).
  - Tombol `"Lunasi sisa"` pada `AgentInstallmentFormModal` mengisi state digit integer `agent.remaining` yang otomatis dirender terformat ribuan di dalam `<Input>` dan tetap me-reset `idempotencyKey`.
  - Saat `isContractLocked === true` pada edit kontrak, input tetap `disabled` dengan tampilan angka terformat ribuan + catatan kunci permanen.

### 3. `[CR-06.4]` Konfirmasi Filter Periode pada Laporan Harian Office
- **Route & Komponen Terdampak:** `/office/reports` (`OfficeReportFilters.tsx`, `ReportFilterControls.tsx` → `ReportSecondaryFilterRow`).
- **Pola Interaksi Draft State + Konfirmasi:**
  - Input tanggal `Dari tanggal` (`aria-label="Dari tanggal"`) dan `Sampai tanggal` (`aria-label="Sampai tanggal"`) dikelola dalam **draft state lokal** (`draftDateFrom`, `draftDateTo`) yang disinkronkan saat filter aktif berubah atau di-reset; mengetik/memilih tanggal tidak langsung memicu fetch API.
  - Bungkus rentang tanggal + tombol **`"Terapkan"`** (`type="submit"`, `h-11 lg:h-9`, `variant="default"`, `px-3 text-xs`) di dalam `<form onSubmit={...}>` sehingga menekan **`Enter`** pada input tanggal juga menerapkan filter.
  - **Validasi Inline:** Bila `draftDateFrom && draftDateTo && draftDateFrom > draftDateTo`, blokir submit dan tampilkan pesan error inline (`role="alert"`, `text-xs text-status-danger-fg`): `"Tanggal mulai tidak boleh melebihi tanggal selesai."` (tidak memicu request).
  - Tombol **`"Terapkan"`** disabled bila rentang invalid atau nilai draft sama dengan filter aktif (`draftDateFrom === (dateFrom ?? "") && draftDateTo === (dateTo ?? "")`).
  - Tombol **`"Reset Filter"`** membersihkan draft tanggal, pesan error inline, input pencarian, serta seluruh filter aktif (`onReset()` + reset halaman ke 1).
  - Badge jumlah filter aktif mobile (`countActiveExtraFilters`) hanya menghitung filter yang sudah diterapkan (aktif), bukan draft.
- **4 Async States:** Daftar tetap menggunakan `AsyncStateView`/`ServerDataTable` dengan `keepPreviousData` (`Loading`, `Empty` + tombol `Reset Filter`, `Error` + retry, `Success`).

### 4. `[CR-06.5]` Tombol Back Seragam pada 6 Halaman Child Project Detail
- **Komponen Baru Reusable (≤ 30 baris):** `src/workspaces/office/features/projects/components/ProjectChildBackLink.tsx`.
  - Target URL: `/office/projects/${projectId}`.
  - Gaya identik dengan back link `ProjectDetailHeader`: `buttonVariants({ variant: "outline", size: "sm" })`, `"h-10 w-fit gap-1.5 border-border bg-surface px-3 text-xs text-text-secondary hover:bg-surface-active hover:text-text-primary sm:h-9"`, ikon `<ArrowLeft className="size-3.5" aria-hidden="true" />`, teks **`"Kembali ke Overview & Area"`**.
- **Pemasangan Seragam (tepat di atas `<PageHeader>` dengan wrapper `space-y-4`/`space-y-5`):**
  1. `/office/projects/[projectId]/drawings` (`DrawingGalleryContent.tsx`)
  2. `/office/projects/[projectId]/comms/in` (`CommsContent.tsx` — `INBOUND`)
  3. `/office/projects/[projectId]/comms/out` (`CommsContent.tsx` — `OUTBOUND`)
  4. `/office/projects/[projectId]/document-out` (`DocumentOutContent.tsx`)
  5. `/office/projects/[projectId]/document-in/reports/daily` (`PeriodPdfExportContent.tsx` — `mode="daily"`)
  6. `/office/projects/[projectId]/document-in/reports/monthly` (`PeriodPdfExportContent.tsx` — `mode="monthly"`)
- **Sinkronisasi Copy Read-Only:** Pada `PageInfoDialog` milik `DrawingGalleryContent`, `CommsContent`, dan `DocumentOutContent`, ganti teks *"Proyek berada di Archive..."* menjadi *"Proyek berstatus Selesai sehingga ... bersifat baca saja."*

### 5. `[CR-06.6]` Filter Rentang Tanggal Laporan Site Manager Office
- **Route & Komponen Terdampak:** `/office/site-manager-reports` (`OfficeSiteManagerReportHistory.tsx`, `OfficeSiteManagerReportFilters.tsx`).
- **Kontrak API & Acuan Tanggal:** Meneruskan query `dateFrom` & `dateTo` (`YYYY-MM-DD`) ke `GET /api/v1/office/site-manager/reports` yang menyaring berbasis tanggal laporan/periode (`eventDate` untuk `URGENT`, `routineWeekStart` untuk `WEEKLY`).
- **Pola Filter Seragam dengan `[CR-06.4]`:**
  - Tambah kontrol `Dari tanggal` & `Sampai tanggal` (`Input type="date"`, `h-11 sm:h-9 tabular-nums sm:text-xs`, `aria-label` eksplisit) dalam `<form onSubmit>` dengan draft state lokal + tombol **`"Terapkan"`** (`type="submit"`, `h-11 sm:h-9`) + dukungan `Enter` + validasi inline `role="alert"` bila `draftDateFrom > draftDateTo`.
  - Menerapkan filter tanggal mereset `page` ke 1.
  - Tombol **`"Reset Filter"`** aktif bila ada filter aktif (proyek, tipe, atau rentang tanggal) **atau** draft tanggal terisi, lalu membersihkan semuanya sekaligus mereset `page` ke 1.
  - Dropdown Proyek hanya memakai `useProjectsQuery` (seluruh 3 status `PERSIAPAN`/`BERJALAN`/`SELESAI`); **hapus** `useArchivedProjectsQuery` dan suffix `"(Arsip)"` (`CR-06.9`).
- **4 Async States:** Tetap dibungkus `CachedAsyncStateView`; state `Empty` saat `hasFilters` menampilkan deskripsi penyesuaian proyek/tipe/tanggal + tombol `Reset Filter`.

### 6. `[CR-06.7]` Penamaan Tombol Detail Project & Perapian Layout `AreaCard`
- **Header Detail Project (`ProjectDetailHeader.tsx` & error state `ProjectDetailContent.tsx`):**
  - Tombol kembali selalu menuju `/office/projects` dengan teks **`"Kembali ke Semua Project"`**.
  - Tombol aksi edit tunggal berlabel **`"Edit Project"`** (`variant="outline"`, `h-10 sm:h-9`).
  - **Hapus** tombol `"Tandai Selesai"`, `"Arsipkan"`, dan `"Pulihkan Project"` beserta props terkait.
- **Layout `AreaCard.tsx`:**
  - **Header Kanan Atas:** `<div className="flex shrink-0 items-center gap-1">` berisi:
    1. `<StatusIndicator>` (`"Belum ditugaskan"` warning / `"Pengawas nonaktif"` danger / `"Aktif"` success).
    2. Jika `canViewHistory`: tombol ikon `History` (`variant="ghost"`, `size="icon"`, `className="size-11 text-text-secondary hover:text-text-primary md:size-8"`, `title="Riwayat Penugasan"`, `aria-label={`Riwayat penugasan area ${area.name}`}`).
    3. Jika `canEditArea`: tombol ikon `Pencil` (`variant="ghost"`, `size="icon"`, `className="size-11 text-text-secondary hover:text-text-primary md:size-8"`, `title="Edit Area"`, `aria-label={`Edit area ${area.name}`}`).
  - **Label Seksi Kartu:** Gunakan sentence-case tanpa `uppercase tracking-wider` (`text-xs font-medium text-text-muted`: `"Pengawas aktif"`, `"Site Manager area"`).
  - **Footer Kartu (hanya dirender jika `canEditArea`):** Grid 2 kolom sejajar (`mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-3`):
    - Tombol 1 (`variant="outline"`, `size="sm"`, `className="h-10 w-full whitespace-nowrap px-2.5 text-xs text-text-primary md:h-8"`, `aria-label={active ? \`Ganti Supervisor area ${area.name}\` : \`Tugaskan Supervisor area ${area.name}\`}`): **`"Ganti SPV"`** / **`"Tugaskan SPV"`**.
    - Tombol 2 (`variant="outline"`, `size="sm"`, `className="h-10 w-full whitespace-nowrap px-2.5 text-xs text-text-primary md:h-8"`, `aria-label={area.activeSiteManagerAssignment ? \`Ganti Site Manager area ${area.name}\` : \`Tugaskan Site Manager area ${area.name}\`}`): **`"Ganti SM"`** / **`"Tugaskan SM"`**.

### 7. `[CR-06.8]` Pemisahan Tanggal Laporan vs Waktu Kirim pada Detail Laporan Harian
- **Route & Komponen Terdampak:** `/office/reports/[reportId]` (`ReportDetailView.tsx`).
- **Header di Bawah `<h1>`:** Tampilkan **hanya** tanggal bisnis laporan `{formatIdDate(report.reportDate)}` dengan ikon `<Calendar className="size-3.5 text-text-muted" aria-hidden="true" />` — **tanpa** jam kirim (`sentTime` dihapus dari baris ini).
- **Kartu `Paraf Pengirim`:** Tampilkan tanggal **dan** jam aktual pengiriman dari `report.submittedAt` pada zona waktu proyek (`report.project.timezone`), bukan dari `report.reportDate` (mis. `Terkirim {formatDateInTimezone(report.submittedAt, report.project.timezone)} · {formatTimeInTimezone(report.submittedAt, report.project.timezone)}`, fallback `formatShortTimezone(report.project.timezone)` bila waktu kosong).
- **Hallmark Floor Hygiene:** Heading kartu `"Kondisi Lapangan"` & `"Paraf Pengirim"` memakai `text-xs font-semibold text-text-muted` (tanpa `uppercase tracking-wider`).

### 8. `[CR-06.9]` Penghapusan Fitur Archive Project & 3 Status Terpadu di `/office/projects`
- **Navigasi & Route yang Dihapus:**
  - Hapus grup `"Arsip"` & item **`Archive Project`** (`/office/archive`) dari `office-nav.config.ts`.
  - Hapus halaman `src/app/(office)/office/archive/page.tsx` serta komponen/dialog arsip proyek (`ProjectArchiveContent`, `ArchiveYearTable`, `ConfirmArchiveProjectDialog`, `ConfirmCompleteProjectDialog`, `RestoreProjectDialog`, `ProjectLifecycleDialogs`).
  - Hapus prop `isArchivedProject` & cabang `/office/archive` di `WorkspaceBreadcrumbs.tsx` (seluruh halaman proyek selalu berakar pada `Semua Project` → `/office/projects`).
  - Hapus capability arsip proyek (`canViewArchive`, `canArchiveProjects`) di `office-access.policy.ts`; **pertahankan** `canManageDrawings` dan `canViewArchivedDrawings`.
- **Daftar Project (`/office/projects` — `ProjectListContent`, `ProjectTable`, `ProjectMobileCard`):**
  - `UnderlineTabsBar` menampilkan **4 tab**: **`Semua`** *(default)* | **`Berjalan`** | **`Persiapan`** | **`Selesai`** dengan counter `statusCounts` dari BE (`all`, `BERJALAN`, `PERSIAPAN`, `SELESAI`), **tanpa** `rightSlot` tautan Archive Project.
  - Warna status (`StatusIndicator`): `BERJALAN` (`tone="success"` · `"Berjalan"`), `PERSIAPAN` (`tone="muted"` · `"Persiapan"`), `SELESAI` (`tone="info"` · `"Selesai"`).
  - Hapus tombol `"Arsipkan"` & props `onArchive`/`canArchive` pada `ProjectTable` dan `ProjectMobileCard`. Untuk proyek `SELESAI`, tombol `Edit`/`Ubah` hanya tampil untuk **`OWNER`** (tersembunyi untuk `ADMIN`), sedangkan tombol `Detail` tampil untuk keduanya.
- **Form Project (`ProjectFormModal.tsx` & `ProjectScheduleSection.tsx`):**
  - Ganti kontrol `Status Proyek` dari `SegmentedControl` (2 opsi) menjadi shadcn/ui `<Select>` standar Office (`SelectTrigger h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs`, `<SelectContent alignItemWithTrigger={false}>`) dengan **3 opsi**: `Persiapan` (`PERSIAPAN`), `Berjalan` (`BERJALAN`), `Selesai` (`SELESAI`).
  - Validasi Zod (`projectFormSchema`): `status: z.enum(["PERSIAPAN", "BERJALAN", "SELESAI"])`. Saat edit proyek `SELESAI`, form mempertahankan `status: "SELESAI"` (tidak dipaksa menjadi `"PERSIAPAN"`).
- **Detail Project Baca-Saja (`ProjectDetailContent.tsx` & `ProjectDetailHeader.tsx`):**
  - `isProjectReadOnly` hanya bergantung pada `project?.status === "SELESAI"` (tanpa `archivedAt`).
  - Ketika `project.status === "SELESAI"`:
    - Area, Drawing, Comms, dan Document Out bersifat baca-saja (`canEditArea = false`).
    - Tombol **`"Edit Project"`** tetap tampil dan aktif **khusus untuk `OWNER`** agar Owner dapat mengubah status proyek kembali ke `BERJALAN`/`PERSIAPAN` (`canEditProject = Boolean(project) && (role === "OWNER" || !isProjectReadOnly) && capabilities.canManageProjects`).
    - Tampilkan banner info baca-saja (`role="status"`, `border-border bg-surface`, ikon `Info`):
      > `"Proyek ini berstatus Selesai sehingga area, dokumen, dan laporan bersifat baca saja. Owner dapat mengubah statusnya kembali melalui Edit Project."`
- **Pengecualian Eksplisit:** Fitur **Arsip Drawing** (`drawings.archived_at`, tab `Aktif` | `Diarsipkan`, dan dialog `ConfirmArchiveDrawingDialog` pada `/office/projects/[projectId]/drawings`) **tetap dipertahankan penuh**.
