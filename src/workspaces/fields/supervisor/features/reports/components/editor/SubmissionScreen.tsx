"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info, MonitorCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useReportWakeLock } from "../../hooks/use-report-wake-lock";
import { reportUploadProgress, reportUploadSize } from "../../lib/report-upload-progress";
import type { PhotoQueueItem } from "../../types/photo-queue.types";
import { ReportUploadVisual } from "./ReportUploadVisual";
export type SubmissionStatus = "uploading" | "saving" | "failed" | "unknown";
export function SubmissionScreen({ status, message, retryAllowed, onRetry, onCheck, photos }: {
  status: SubmissionStatus | null; message?: string | null; retryAllowed: boolean; photos: PhotoQueueItem[];
  onRetry: () => void; onCheck: () => void;
}) {
  const reduced = useReducedMotion();
  const busy = status === "uploading" || status === "saving";
  const screenHeld = useReportWakeLock(busy);
  const transfer = reportUploadProgress(photos);
  return <AnimatePresence>
    {status && <motion.section key="report-submission" role="dialog" aria-modal="true" aria-labelledby="submission-title"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.2 }}
      className="supervisor-ui fixed inset-0 z-[75] overflow-y-auto overscroll-contain bg-background px-5 py-[max(20px,env(safe-area-inset-top),env(safe-area-inset-bottom))] text-center">
      <div className="mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center gap-4">
        <h1 id="submission-title" className="spv-text-title font-bold text-text-primary">{status === "uploading" ? "Mengunggah foto laporan" : status === "saving" ? "Menyimpan laporan" : status === "unknown" ? "Status pengiriman belum dapat dipastikan" : "Laporan belum berhasil dikirim"}</h1>
        {busy ? <ReportUploadVisual /> : <TriangleAlert aria-hidden="true" className="my-3 size-12 text-status-warning-fg" />}
        {busy && <>
          <strong className="spv-radius-pill bg-primary/10 px-6 py-2 spv-text-metric text-primary">{transfer.percentage}%</strong>
          <p role="status" className="spv-text-body text-text-secondary">{status === "saving" ? "Foto selesai diunggah. Menunggu konfirmasi server." : "Mengunggah dokumentasi ke server. Kecepatan mengikuti koneksi internet."}</p>
          <p className="spv-text-label text-text-secondary">{transfer.ready} dari {transfer.total} foto terunggah
            {transfer.allSizesKnown && <span className="mt-1 block">{reportUploadSize(transfer.sentBytes)} / {reportUploadSize(transfer.totalBytes)}</span>}</p>
          <div role="progressbar" aria-label="Progres pengiriman laporan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={transfer.percentage} className="h-2.5 w-full overflow-hidden spv-radius-pill bg-primary/10">
            <span className="block h-full w-full origin-left spv-radius-pill bg-primary transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${transfer.percentage / 100})` }} />
          </div>
          <div role="note" className="w-full spv-radius-card border border-primary/20 bg-primary/5 p-4 text-left spv-text-label text-text-primary">
            <p className="flex items-start gap-2 font-semibold"><Info aria-hidden="true" className="mt-1 size-4 shrink-0" />Tetap di halaman ini sampai laporan terkirim.</p>
            <p className="mt-2">Jangan tekan Kembali, tutup aplikasi, atau kunci layar. Pastikan koneksi internet tetap tersambung.</p>
            <p className="mt-3 flex items-start gap-2 text-text-secondary"><MonitorCheck aria-hidden="true" className="mt-1 size-4 shrink-0" />{screenHeld ? "Layar dijaga tetap menyala selama pengiriman." : "Usahakan layar tetap menyala hingga proses selesai."}</p>
          </div>
        </>}
        {!busy && <p role="status" className="spv-text-label text-text-secondary">{message ?? "Periksa koneksi, lalu periksa status laporan sebelum mengirim ulang."}</p>}
        {(status === "failed" || status === "unknown") && <div className="mt-2 grid w-full gap-2">
          {retryAllowed && <Button type="button" onClick={onRetry} className="spv-touch bg-primary text-primary-foreground">Coba kirim lagi</Button>}
          <Button type="button" variant="outline" onClick={onCheck} className="spv-touch">Periksa status laporan</Button>
        </div>}
      </div>
    </motion.section>}
  </AnimatePresence>;
}
