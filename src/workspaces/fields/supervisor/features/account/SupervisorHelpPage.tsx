import { CircleHelp } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/shared/components/ui/accordion";

const questions = [
  ["Mengapa laporan berikutnya terkunci?", "Laporan harian dibuat sesuai urutan tanggal. Selesaikan laporan tertua yang ditandai Perlu Segera Dibuat terlebih dahulu. Laporan terlambat tetap dapat dikirim untuk tanggal yang diizinkan."],
  ["Di mana laporan yang sudah terkirim?", "Buka Riwayat untuk melihat laporan milik Anda, termasuk laporan terlambat. Gunakan pencarian, filter tanggal dan pagination untuk mencari laporan, lalu buka Detail."],
  ["Bagaimana jika foto hilang setelah memuat ulang?", "Isian sementara dapat dipulihkan pada tab yang sama. Foto lokal yang belum terunggah harus dipilih ulang. Ikuti pesan pada tiap foto dan jangan tutup aplikasi selama pengiriman."],
  ["Bagaimana mencatat pengeluaran?", "Buka Biaya lalu Catat Pengeluaran. Pengeluaran baru mengikuti penugasan aktif, disertai tanggal, kategori, nominal, keterangan dan 1–10 foto bukti JPG/PNG."],
  ["Apa yang dilakukan jika pengiriman belum pasti?", "Tetap di halaman pengiriman dan gunakan Periksa status laporan. Jangan mengirim ulang sebelum hasilnya dipastikan. Jika gangguan berlanjut, hubungi Admin Office."],
] as const;

export function SupervisorHelpPage() {
  return <div className="spv-help-page space-y-6">
    <section className="spv-profile-hero"><CircleHelp aria-hidden="true" /><h2>Panduan Supervisor</h2><p>Laporan harian, dokumentasi lapangan dan pengeluaran.</p></section>
    <section className="spv-profile-information"><h2>Pertanyaan Umum</h2>
      <Accordion>{questions.map(([title, description], index) => <AccordionItem key={title} value={index}>
        <AccordionTrigger>{title}</AccordionTrigger><AccordionContent>{description}</AccordionContent>
      </AccordionItem>)}</Accordion>
    </section>
    <section className="spv-profile-information"><h2>Hubungi Admin Office</h2>
      <p className="spv-text-body">Gunakan kontak admin kantor yang diberikan kepada Anda. Sertakan nama project, area, tanggal laporan dan pesan kesalahan agar kendala dapat diperiksa.</p>
    </section>
  </div>;
}
