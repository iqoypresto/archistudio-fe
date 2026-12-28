# Font lokal

Font variabel ini dimuat oleh `src/app/layout.tsx` melalui `next/font/local`.
Build tidak memerlukan koneksi Google Fonts. Nama keluarga dan variabel CSS
tetap Inter (`--font-inter`), Plus Jakarta Sans (`--font-plus-jakarta`), dan
JetBrains Mono (`--font-jetbrains-mono`).

Sumber berkas asli: repositori resmi [Google Fonts](https://github.com/google/fonts).

| Berkas lokal | Sumber | Lisensi yang disertakan |
| --- | --- | --- |
| `Inter.ttf` | `ofl/inter/Inter[opsz,wght].ttf` | `Inter-OFL.txt` |
| `PlusJakartaSans.ttf` | `ofl/plusjakartasans/PlusJakartaSans[wght].ttf` | `PlusJakartaSans-OFL.txt` |
| `JetBrainsMono.ttf` | `ofl/jetbrainsmono/JetBrainsMono[wght].ttf` | `JetBrainsMono-OFL.txt` |

Ketiganya memakai SIL Open Font License 1.1. Simpan lisensi ketika memperbarui
atau mendistribusikan font. Berkas font tidak diunduh otomatis saat build.
