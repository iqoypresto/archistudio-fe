"use client";

import { MessageCircle, Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/shared/components/ui/accordion";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";

const questions = [
  { id: "deadline", title: "Kapan batas kirim Laporan Rutin?", answer: "Laporan Rutin dikirim setiap minggu paling lambat Sabtu pukul 18.00 WIB. Laporan susulan yang masih menjadi tanggung jawab Anda tetap tersedia di menu Laporan." },
  { id: "types", title: "Apa bedanya Laporan Rutin dan Laporan Mendesak?", answer: "Laporan Rutin merangkum pekerjaan mingguan per area. Laporan Mendesak mencatat kejadian pada tanggal yang dipilih dan tidak menggantikan laporan rutin. Jika jaringan terputus, isian sementara dapat dipulihkan pada tab yang sama; foto lokal mungkin perlu dipilih ulang. Bila hasil kirim belum diketahui, gunakan Periksa hasil pengiriman." },
  { id: "assignment", title: "Mengapa area lama tidak bisa dilaporkan?", answer: "Laporan Mendesak membutuhkan penugasan yang masih aktif dan tanggal kejadian dalam penugasan tersebut. Laporan Rutin susulan tetap dapat dikirim untuk minggu yang menjadi tanggung jawab Anda. Jika penugasan keliru, hubungi Admin Office." },
  { id: "finance", title: "Bagaimana cara mengunduh rekap Keuangan?", answer: "Masuk ke menu Keuangan, pilih project, area, minggu, dan kategori yang ingin direkap. Tekan Ekspor Excel (.xlsx), periksa cakupannya, lalu pilih Unduh Excel. Hasilnya berisi sheet Dashboard & Rekap dan Data Transaksi." },
];

// Temporary dummy contact explicitly requested by the user; replace before release.
const support = { whatsapp: "https://wa.me/6281234567890", telephone: "tel:+6281234567890" };

export function ManagerHelp() {
  return <div className="manager-help-page">
    <section aria-labelledby="manager-faq-title"><h2 id="manager-faq-title">Pertanyaan Umum</h2>
      <Accordion multiple={false} defaultValue={["finance"]} className="manager-help-accordion">
        {questions.map(question => <AccordionItem key={question.id} value={question.id}>
          <AccordionTrigger>{question.title}</AccordionTrigger><AccordionContent><p>{question.answer}</p></AccordionContent>
        </AccordionItem>)}
      </Accordion>
    </section>
    <Card className="manager-support-card"><CardContent>
      <h2>Butuh Bantuan Langsung?</h2><p>Hubungi tim Office jika terkendala akses akun atau penugasan area.</p>
      <Button nativeButton={false} render={<a href={support.whatsapp} target="_blank" rel="noopener noreferrer" />} className="manager-support-whatsapp"><MessageCircle aria-hidden />Chat WhatsApp Admin</Button>
      <Button nativeButton={false} render={<a href={support.telephone} />} variant="outline" className="manager-support-phone"><Phone aria-hidden />Telepon Support Office</Button>
      <p className="manager-support-placeholder">Nomor kontak sementara (dummy).</p>
    </CardContent></Card>
    <p className="manager-help-footer">ArchiStudio · Site Manager</p>
  </div>;
}
