# Perbaikan konteks dan lifecycle form laporan SM

Tanggal: 14 Desember 2026.

## Konteks area dan periode

`useManagerFormContext` mencoba ulang gangguan koneksi/server satu kali. Penolakan izin dan validasi periode tidak dicoba ulang otomatis. `ManagerReportContextStatus` membedakan gangguan sementara, penugasan yang tidak berizin, periode tidak valid, dan laporan yang sudah terkirim. Alasan lain mengikuti pesan API.

Tombol Konfirmasi tetap memerlukan hasil konteks yang berhasil dengan `canCreate=true`. Isian dan foto tidak dihapus oleh percobaan ulang. Nama proyek/area dari bootstrap bukan bukti izin membuat laporan pada periode tertentu. Jika laporan sudah terkirim, pengguna mendapat tautan ke detailnya.

Penyebab respons gagal pada screenshot awal belum diketahui tanpa respons API/log server. Perbaikan ini menangani pemulihan gangguan sementara dan memperlihatkan alasan yang sebelumnya tertutup pesan generik; tidak mengubah aturan izin backend.

## Laporan susulan berikutnya

Next.js Cache Components mempertahankan state halaman melalui React Activity. Form sekarang dibatasi oleh identitas akun, jenis, area, minggu, dan `router.bfcacheId`, sehingga pembukaan laporan baru memiliki state pengiriman baru. Kunci penyimpanan draft tetap berdasarkan akun/jenis/area/minggu agar draft yang belum terkirim dapat dipulihkan.

State notifikasi sukses dibersihkan saat Activity menyembunyikan form. Membuka laporan berikutnya tidak memutar ulang notifikasi pengiriman sebelumnya.

## Verifikasi

- 154 tes frontend lulus, termasuk klasifikasi kegagalan dan batas percobaan ulang.
- Typecheck dan lint file yang berubah lulus.
- Browser lokal dengan API fixture: kegagalan server lalu coba lagi, akses ditolak, periode tidak valid, laporan sudah terkirim, dan dua pengiriman berurutan dengan ID/minggu berbeda. Tidak ada laporan dikirim ke backend nyata dalam pengujian ini.
- Form diperiksa pada viewport HP 390 px. Uji browser ini memakai server development.

Backend, database, dependency, dan animasi sukses bersama tidak diubah.
