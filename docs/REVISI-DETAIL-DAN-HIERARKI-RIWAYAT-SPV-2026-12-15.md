# Revisi riwayat dan detail SPV — 15 Desember 2026

Revisi mengikuti persetujuan pengguna dan referensi dua jenis detail laporan. Header detail existing dipertahankan.

## Hasil implementasi

- Label periode hanya menjadi pemisah: ukuran 14 px, bobot 500, garis tipis, padding bawah 16 px. Jumlah laporan per kelompok dihapus; pagination dan ringkasan total server tetap tersedia.
- Badge Terlambat dihapus dari kartu daftar riwayat. Field `isLate`, API dan penyimpanan tidak diubah. Detail tetap menampilkan banner pengiriman terlambat beserta tanggal/jam server sesuai zona project.
- Detail menonjolkan project, area dan tanggal. Ringkasan NO_WORK berisi jenis dan alasan. WORK berisi jenis, cuaca dan pekerja hadir, diikuti kartu uraian, hambatan serta rencana besok bila datanya tersedia. Header kartu hangat memakai ikon; penanggung jawab memakai inisial, nama dan jabatan laporan.
- Hingga tiga foto ditampilkan semua. Untuk jumlah lebih besar, galeri menampilkan dua pratinjau serta tile jumlah foto tersisa. Lihat Semua membuka viewer existing dan seluruh foto tetap dapat ditelusuri. Dua pratinjau dari 20 foto berarti tile `+18 Foto`. Batas unggah tetap 15; fixture 20 hanya menguji pembacaan data lama dengan jumlah lebih besar, bukan mengubah kontrak upload.
- Avatar shadcn/Base UI ditambahkan menggunakan dependency yang sudah tersedia. Fallback memakai ikon `CircleUserRound`, tanpa gambar eksternal. Badge hijau bersifat dekoratif, bukan indikator kehadiran online. Drawer akun SPV tetap memakai identitas sesi dan menu existing.
- Avatar header dan navigasi bawah hanya muncul pada route utama Beranda, Laporan, Riwayat, Project dan Biaya. Halaman anak, termasuk detail laporan, form, detail project, file, profil dan bantuan tidak memasangnya.
- CSS detail diimpor langsung pada layout SPV dan seluruh selector dibatasi tema SPV. Primitive Avatar baru tidak mengubah pemakaian komponen SM/Office.

## Data dan akses

Tidak ada migrasi, penghapusan status, mutasi laporan atau perubahan query backend pada revisi ini. Riwayat tetap memakai scope akun sendiri serta pagination server. Detail backend tetap menyertakan `supervisorId` sesi pada query untuk SPV sebelum hidrasi data. File tetap menggunakan endpoint privat existing; thumbnail diminta secara lazy dan gambar penuh diminta saat viewer dibuka. Maksimum tiga thumbnail awal untuk galeri besar, tanpa request ke sumber avatar eksternal.

## Verifikasi

- 173 tes frontend dan 281 tes backend lulus.
- Typecheck dan lint komponen terkait lulus; build produksi berhasil.
- Harness `tests/browser/spv-history-detail-revision-check.mjs` memeriksa riwayat dan detail pada 360/430 px: NO_WORK dengan 3 foto, WORK dengan 15 foto, dan data lama WORK dengan 20 foto. Memeriksa pemisah tanpa counter, ketiadaan badge list, Avatar fallback, visibilitas navigasi/header, warna strip kartu, overflow horizontal, pembukaan dan perpindahan viewer, serta tidak mengambil file penuh sebelum preview.
- Semua API pada harness browser dicegat dan dijawab fixture; endpoint lain ditolak. Tidak membaca atau menulis laporan aplikasi nyata. Cakupan ini menguji UI terintegrasi dengan kontrak dummy, bukan audit ulang database produksi. Regresi backend dilindungi suite 281 tes.
- Artefak lokal: `../../output/spv-history-detail-revision/`, termasuk screenshot dan `results.json`. Foto dummy berupa PNG satu piksel, sehingga gambar kartu pada screenshot tidak mewakili foto pengguna.

Rujukan aktif: [Design MD Supervisor](../DESIGN-SUPERVISOR.md).
