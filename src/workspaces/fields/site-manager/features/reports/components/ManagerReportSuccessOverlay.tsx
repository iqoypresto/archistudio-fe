"use client";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Building2, Images } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
interface Props { submittedAt: string; areaLabel: string; photoCount: number; onClose: () => void }
export function ManagerReportSuccessOverlay({ submittedAt, areaLabel, photoCount, onClose }: Props) {
  const reduced = useReducedMotion();
  const time = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }).format(new Date(submittedAt));
  return <>
    <div className="manager-transfer-body">
      <motion.div className="manager-transfer-success-mark" aria-hidden="true"
        initial={{ scale: reduced ? 1 : 0.75, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}>
        <svg viewBox="0 0 48 48" fill="none"><motion.path d="m11 25 8 8 18-19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : 0.12 }} /></svg>
      </motion.div>
      <h1 id="manager-transfer-title">Laporan Terkirim!</h1>
      <p role="status">Data laporan dan dokumentasi foto telah sukses disimpan.</p>
      <dl className="manager-transfer-receipt">
        <div><dt><CalendarDays size={18} /><span className="sr-only">Waktu kirim</span></dt><dd>{time}</dd></div>
        <div><dt><Building2 size={18} /><span className="sr-only">Area</span></dt><dd>{areaLabel}</dd></div>
        <div><dt><Images size={18} /><span className="sr-only">Dokumentasi</span></dt><dd>{photoCount} Foto Dokumentasi</dd></div>
      </dl>
    </div>
    <footer><Button type="button" onClick={onClose}>Kembali ke Daftar Laporan</Button></footer>
  </>;
}
