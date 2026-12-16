# Keuangan, pagination dan loading SPV - 15 Desember 2026

> Pembaruan berikutnya mengganti antrean serial dengan batch dua worker dan memperbaiki timeout commit: [laporan perbaikan](PERBAIKAN-TIMEOUT-SIMPAN-DAN-BATCH-KEUANGAN-SPV-2026-12-15.md).

## Perilaku akhir

Pagination utama berada pada Laporan Harian, Riwayat Laporan, Project dan Riwayat Pengeluaran. Drawer periode Keuangan menambah daftar berpaginasi tersendiri. Wrapper `SupervisorPagination` menampilkan kontrol hanya jika total data melebihi page size dan jumlah halaman lebih dari satu. Kontrol rata tengah, tanpa ringkasan "Menampilkan ... dari ... data" atau pemilih page size. Daftar utama mengambil 10 data; periode mengambil paling banyak 12 minggu.

Pembaruan dengan data cache tidak mengganti konten dengan skeleton dan tidak menambah baris status dalam flow. Status refresh tetap tersedia untuk pembaca layar melalui elemen tersembunyi, dengan `aria-busy` pada konten. Kegagalan pembaruan tetap terlihat sebagai notice yang tidak mendorong kartu. Penolakan akses tetap mengganti konten sesuai kebijakan cache existing.

Skeleton mengikuti bentuk bagian data: kartu kewajiban, strip tanggal/kartu riwayat, project/file, identitas dan kartu detail, donat ringkasan, baris transaksi, daftar periode, form/detail pengeluaran dan penugasan profil. Header dan kontrol statis pada route/session loading tetap terlihat dalam bentuk nonaktif. Halaman Bantuan statis tidak memakai skeleton daftar. Skeleton ringkasan tidak diduplikasi pada daftar transaksi, dan perubahan halaman transaksi tidak memuat ulang ringkasan.

Keuangan mengikuti referensi pengguna: konteks penugasan, ringkasan dengan pemilih minggu, donat/jumlah transaksi dan legenda, Catat Pengeluaran, lalu daftar transaksi. Kategori nol diringkas. Kondisi kosong memiliki total nol dan panel riwayat kosong. Pemilih periode berupa drawer bawah dengan filter bulan, total tiap minggu dan pagination. Minggu lintas bulan dikelompokkan menurut tanggal Senin. Tombol Kembali ke Minggu Ini tetap tersedia pada minggu lain.

Form memiliki kartu penugasan, kategori, tanggal DD/MM/YYYY, nominal dengan awalan Rp, keterangan dan pemilih bukti besar. Kuota tetap 1-10 foto JPG/PNG; kompresi, review, validasi tanggal, penjaga keluar dan simpan existing dipertahankan.

Daftar transaksi membuka `/fields/supervisor/finance/[expenseId]`. Detail menampilkan kategori, nominal, status tersimpan, tanggal pengeluaran, waktu pencatatan, keterangan, penanggung jawab serta bukti dengan nama/ukuran/waktu unggah dari server. Tanggal transaksi dan waktu pencatatan dipisahkan. Metadata yang tidak tersedia tidak dibuat-buat. Halaman anak tidak memiliki profil header atau navigasi bawah. Pratinjau bukti memakai tema gelap; viewer detail memuat konteks transaksi dan hanya foto transaksi tersebut.

## Nama dan pengiriman bukti

Unggahan baru memakai `Bukti-Pengeluaran-YYYY-MM-DD-01.jpg`, dengan tanggal transaksi dan nomor 01-10; PNG memakai `.png` pada tahap unggah. Normalisasi JPEG server menyesuaikan ekstensi akhir. Nama di daftar persiapan dan payload upload memakai helper yang sama. Nama asli file pada perangkat dan file lama tidak diganti. Objek File sumber tidak dibuat ulang hanya untuk penamaan sehingga identitas retry tetap stabil.

Keuangan mengirim foto berurutan melalui upload session/chunk existing; bukan mengirim 10 foto paralel. Setelah semua bukti selesai, transaksi disimpan sekali dengan ID bukti terurut. Retry pada input yang sama memakai ID transaksi dan bukti yang sudah selesai, sesuai suite pengiriman existing. Nama file bukan kunci relasi atau uniqueness database. Transaksi dan file memakai UUID berbeda; Google Drive memakai ID file. Dua SPV dapat memiliki nama bukti sama tanpa menimpa data. Tidak menambah klaim bahwa semua gangguan jaringan dapat dihindari.

## API dan batas akses

- Endpoint baru `GET /api/v1/fields/supervisor/expenses/periods` menerima `projectId`, `areaId`, `month=YYYY-MM` opsional, `page` dan `pageSize` maksimum 12. Response paginated `data: [{weekStart,weekEnd,totalAmount}]`, `meta`, dan `earliestWeek`.
- Batas awal periode berasal dari penugasan/transaksi pemilik. Total transaksi dihitung dengan satu aggregate untuk rentang halaman, setelah filter `supervisorId` sesi, project, area dan tanggal. Tidak mengambil semua baris transaksi atau melakukan N+1 request mingguan. Minggu kosong tetap dapat dipilih. Area milik akun lain menghasilkan data kosong dan `earliestWeek: null`.
- Detail SPV memasukkan `supervisorId` sesi dalam query sebelum hidrasi. ID asing menghasilkan 404. Metadata bukti dibaca setelah izin detail lolos, dalam satu query ID file; tidak mengirim ID Drive atau URL publik. File tetap melalui endpoint privat existing.
- Tidak ada perubahan schema, migrasi, instalasi package atau mutasi database aplikasi nyata. FE dan BE perlu memakai source pasangan ini agar endpoint periode tersedia.

## Verifikasi

- 175 tes FE dan 288 tes BE lulus, termasuk retry batch existing, penamaan file, pembatasan periode, total bigint, scope detail sebelum metadata dan filter aggregate pemilik.
- Typecheck FE/BE, typecheck script BE, lint terkait dan build produksi lulus.
- Browser fixture 360/430 px: kondisi kosong/donat, drawer periode, detail, viewer, form, skeleton, serta seluruh pagination utama dengan 0/10/11 data. Kontrol rata tengah, tanpa ringkasan jumlah. Segarkan tidak mengubah posisi kartu. Nama file terbukti pada payload upload; fixture menghentikan upload agar tidak mengirim ke Drive.
- PostgreSQL/HTTP dummy dengan sesi autentikasi: total/list/periods hanya milik akun, minggu nol dan pagination benar, area asing tidak membocorkan rentang, input take/bulan salah ditolak, metadata detail sendiri tersedia, detail/file asing ditolak. Dua file bernama sama terbukti memiliki ID dan pemilik berbeda. Database dummy dibuang setelah pengujian.
- Artefak: `../../output/spv-finance-loading-pagination/` untuk UI dan `../../output/spv-finance-api-e2e/results.json` untuk audit HTTP/DB. Foto dummy pada screenshot berupa piksel placeholder, bukan foto pengguna. Uji transfer Drive nyata tidak dilakukan.

Rujukan: [Design Supervisor](../DESIGN-SUPERVISOR.md), [kontrak API](05-api-contract.md).
