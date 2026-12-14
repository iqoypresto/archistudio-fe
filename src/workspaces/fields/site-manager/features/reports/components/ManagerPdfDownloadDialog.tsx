"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { Button } from "@/shared/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { ManagerDialog, ManagerDialogContent } from "../../../shell/ManagerDialog";
import type { ManagerPdfState } from "../hooks/use-manager-pdf-download";
import type { ManagerPdfTransfer } from "../api/manager-pdf.api";
import { ManagerPdfDownloadVisual } from "./ManagerPdfDownloadVisual";

const copy = {
  confirm: { title: "Unduh PDF?", description: "Laporan beserta dokumentasi foto akan disiapkan sebagai PDF." },
  pending: { title: "Menyiapkan PDF", description: "Sedang menyiapkan laporan dan foto. Tunggu sebentar." },
  ready: { title: "PDF Siap", description: "Permintaan unduh telah diteruskan ke browser. Periksa daftar unduhan perangkat Anda." },
  error: { title: "PDF Belum Dapat Diunduh", description: "Silakan coba kembali setelah koneksi tersedia." },
};

function fileSize(bytes: number) {
  const unit = bytes >= 1024 * 1024 ? "MB" : bytes >= 1024 ? "KB" : "B";
  const value = unit === "MB" ? bytes / (1024 * 1024) : unit === "KB" ? bytes / 1024 : bytes;
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value)} ${unit}`;
}

export function ManagerPdfDownloadDialog({ open, state, transfer, error, reportLabel, onClose, onDownload }: {
  open: boolean;
  state: ManagerPdfState;
  transfer: ManagerPdfTransfer;
  error: string | null;
  reportLabel: string;
  onClose: () => void;
  onDownload: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const receiving = state === "pending" && transfer.loaded > 0;
  const phase = state === "pending" ? receiving ? "receiving" : "preparing" : state;
  return <MotionConfig reducedMotion="user"><ManagerDialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <ManagerDialogContent className="manager-pdf-dialog" showCloseButton={state !== "ready"}>
      <ManagerPdfDownloadVisual state={state} transfer={transfer} onComplete={onClose} />
      <AnimatePresence mode="wait" initial={false}><motion.div key={phase} className="manager-pdf-body"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }} transition={{ duration: reduceMotion ? 0 : 0.16 }}>
      <DialogHeader><DialogTitle aria-live="polite">{receiving ? "Mengunduh PDF" : copy[state].title}</DialogTitle><DialogDescription>{state === "error" ? error || copy.error.description : receiving ? "File sedang diterima dari server." : copy[state].description}</DialogDescription></DialogHeader>
      {receiving && <div className="manager-pdf-transfer" role="progressbar" aria-label="Penerimaan PDF" aria-valuemin={0} aria-valuemax={100} aria-valuenow={transfer.percentage ?? undefined}>
        {transfer.percentage !== null && <strong>{transfer.percentage}%</strong>}
        <p>{fileSize(transfer.loaded)}{transfer.total ? ` dari ${fileSize(transfer.total)}` : " diterima"}</p>
      </div>}
      {state !== "ready" && <p className="manager-pdf-report-label">{reportLabel}</p>}
      {state === "pending" && <p className="manager-pdf-wait" role="status" aria-busy="true">{receiving ? "Tetap di halaman ini hingga file siap." : "Sedang memproses laporan dan dokumentasi."}</p>}
      {state !== "ready" && <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>{state === "pending" ? "Batalkan" : state === "confirm" ? "Batal" : "Tutup"}</Button>
        {(state === "confirm" || state === "error") && <Button type="button" onClick={onDownload}>{state === "error" ? "Coba Lagi" : "Unduh PDF"}</Button>}
      </DialogFooter>}
      </motion.div></AnimatePresence>
    </ManagerDialogContent>
  </ManagerDialog></MotionConfig>;
}
