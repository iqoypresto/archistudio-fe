# Perbaikan timeout simpan dan batch Keuangan SPV - 15 Desember 2026

Log pengguna menunjukkan tiga foto selesai `POST /uploads/sessions/:id/complete` dengan HTTP 200. Kegagalan terjadi sesudahnya pada `POST /fields/supervisor/expenses`: Prisma P2028 karena transaksi interaktif sudah berumur 5.188 ms atau 6.968 ms, melebihi default 5.000 ms. Pesan Next development tentang server cache yang dinonaktifkan disertai HTTP 200 dan bukan penyebab kegagalan ini.

## Perbaikan penyimpanan

- Write dipisahkan ke `expense-write.repository.ts`. Transaksi hanya memegang validasi ulang, penguncian, pemeriksaan idempotensi, insert expense dan relasi bukti. Project/area/supervisor untuk respons dibaca setelah commit.
- Lock Supervisor, project dan area digabung dalam satu query dengan dependensi urutan. Pembacaan penugasan tetap pada statement berikutnya agar snapshot segar setelah menunggu perubahan penugasan.
- Bukti expense divalidasi dan dikunci sekaligus: READY, purpose/target expense, ID transaksi, area dan uploader harus cocok. Tidak lagi menjalankan query parent laporan yang tidak relevan untuk bukti pengeluaran. Seluruh ID dikunci terurut.
- Relasi 1-10 bukti memakai nested `createMany`, bukan insert satu per satu. Transaksi tetap atomik: bukti tidak cocok membatalkan penyimpanan.
- Batas transaksi lokal ini dibuat eksplisit: `maxWait: 5000`, `timeout: 20000`, ReadCommitted. Tidak mengubah default transaksi global atau menghilangkan deadline. Request create FE memakai 45 detik agar tidak terpotong default HTTP 15 detik saat commit dan pembacaan respons.
- ID transaksi dan payload identik mengembalikan catatan yang sama. Nominal/isi/urutan bukti yang berbeda dengan ID sama tetap 409. ID/data akun lain tidak dikembalikan.

## Perbaikan unggah

Keuangan sekarang memakai `uploadPhotoBatch` yang dipakai laporan SPV/SM: maksimum dua worker, bukan sepuluh request sekaligus. Setiap file tetap memakai upload session, chunk, pemeriksaan READY dan retry storage existing. Urutan payload mengikuti urutan foto yang dipilih, walaupun foto kedua selesai lebih dahulu.

Jika satu worker gagal, antrean tidak memulai transfer baru. Worker yang masih berjalan ditunggu selesai sebelum menampilkan kegagalan dan mengizinkan retry. Receipt sukses tetap disimpan, sehingga retry tidak berlomba dengan transfer sebelumnya atau mengunggah ulang foto READY. Semua bukti harus selesai sebelum request simpan. Progres dihitung dari gabungan setiap foto, termasuk bukti yang sudah selesai pada retry; tidak memakai rumus urutan yang mengasumsikan transfer serial.

Nama `Bukti-Pengeluaran-YYYY-MM-DD-01.jpg/png` tetap memakai tanggal transaksi dan urutan asli. Batch tidak mengubah identitas File sumber, UUID transaksi, atau relasi data. Tidak ada migrasi, rename data lama atau perubahan kuota.

## Hasil verifikasi

- 178 tes FE dan 289 tes BE lulus. Tes lama tetap memeriksa 10 bukti, invalid ownership/status/area, idempotensi, konflik payload dan cleanup. Ekspektasi query/insert disesuaikan ke penguncian gabungan serta `createMany` tanpa melonggarkan aturan bisnis.
- Typecheck FE/BE dan script BE, lint terkait, serta build produksi lulus.
- PostgreSQL/HTTP dummy: insert sengaja diberi delay 5,3 detik. Request dengan 10 bukti berhasil sekitar 5,4 detik, melewati batas lama. Retry identik dan dua request bersamaan menghasilkan satu expense dengan 10 relasi. Payload berbeda ditolak; bukti transaksi lain ditolak tanpa menciptakan expense.
- Uji race menahan advisory lock sambil mengubah penugasan. Submit sempat membaca penugasan lama sebelum menunggu lock, lalu tetap ditolak 403 setelah mutasi commit. Ini memverifikasi pembacaan ulang dengan snapshot segar.
- Browser fixture memilih tiga PNG melalui form, mengirim melalui session/chunk/complete, mensimulasikan respons save 500 lalu Coba Lagi. Maksimum dua foto aktif, hanya tiga sesi dibuat, kedua request simpan memakai payload/ID yang sama, tanpa upload ulang; UI berhasil dan menuju Riwayat. Progres tidak mundur dan nama bukti tetap sesuai urutan.

Artefak: `../../output/spv-finance-api-e2e/results.json` dan `../../output/spv-finance-upload-batch/`. Database dummy dibuang setelah pengujian. Pengujian storage browser menggunakan mock protokol, bukan unggah Google Drive nyata atau mutasi laporan pengguna. Gangguan jaringan di luar batas waktu tetap mungkin; UI mempertahankan retry dengan identitas yang sama.

Perubahan ini menggantikan keterangan antrean serial pada laporan revisi Keuangan sebelumnya. FE dan BE harus memakai source terbaru sebagai pasangan; tidak membutuhkan migrasi database.
