"use client";

import { useEffect } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Progress } from "@/shared/components/ui/progress";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";
import { ExpenseWritingIndicator, preloadExpenseWritingAnimation } from "./ExpenseWritingIndicator";
import type { ExpenseSubmissionPhase } from "../types/expense.types";
import type { ExpenseFormValues } from "../schemas/expense.schema";
import type { ExpenseContext } from "../types/expense-context.types";

export function ExpenseSubmissionDialog({ values, phase, progress, error, saveUncertain = false, onCancel, onConfirm }: {
  values: ExpenseFormValues | null; active?: ExpenseContext["active"]; phase: ExpenseSubmissionPhase;
  progress: number | null; error: string | null; onCancel: () => void; onConfirm: () => void;
  saveUncertain?: boolean;
  photoCount?: number;
}) {
  const reduced = useReducedMotion();
  const reviewing = phase === "idle";
  const busy = phase === "uploading" || phase === "saving";
  useEffect(() => {
    if (values && reviewing && !reduced) preloadExpenseWritingAnimation();
  }, [values, reviewing, reduced]);
  const title = reviewing ? "Simpan pengeluaran ini?" : phase === "success" ? "Pengeluaran Tersimpan"
    : phase === "failed" ? saveUncertain ? "Penyimpanan Belum Dapat Dipastikan" : "Pengeluaran Belum Tersimpan" : phase === "saving" ? "Menyimpan Pengeluaran" : "Mengunggah Bukti Foto";
  return <MotionConfig reducedMotion="user"><Dialog open={Boolean(values)} onOpenChange={open => { if (!open && !busy && phase !== "success") onCancel(); }}>
    <SupervisorDialogContent showCloseButton={reviewing} className="flex max-h-[calc(100dvh_-_2rem_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom))] min-h-0 w-[calc(100%_-_2rem)] min-w-0 max-w-sm flex-col gap-5 overflow-hidden p-5 [overflow-wrap:anywhere] sm:p-6">
      <DialogHeader className={reviewing ? "shrink-0 text-left" : "shrink-0 items-center pr-0 text-center"}><DialogTitle className="min-w-0 break-words spv-text-title ">{title}</DialogTitle><DialogDescription className={reviewing ? "sr-only" : "spv-text-body "}>
        {reviewing ? "Konfirmasi penyimpanan pengeluaran." : busy ? "Tunggu hingga proses selesai."
          : phase === "success" ? "Catatan pengeluaran dan bukti foto sudah tersimpan." : saveUncertain ? "Respons server terputus. Coba lagi untuk memastikan catatan yang sama tersimpan tanpa membuat duplikat."
            : "Isian dan bukti yang berhasil diunggah tetap tersedia untuk dicoba kembali."}
      </DialogDescription></DialogHeader>
      {reviewing && values && (
        <div className="spv-expense-dialog-actions grid shrink-0 grid-cols-2 gap-3">
          <Button type="button" variant="outline" onClick={onCancel} className="spv-touch spv-expense-dialog-btn-outline min-w-0">Batal</Button>
          <Button type="button" onClick={onConfirm} className="spv-touch min-w-0">Konfirmasi</Button>
        </div>
      )}
      {busy && (
        <div className="flex shrink-0 justify-center pt-1" aria-hidden="true">
          <ExpenseWritingIndicator />
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {!reviewing && <motion.div key={phase} initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.1 : 0.2 }} className={`min-h-0 min-w-0 space-y-5 overflow-y-auto overscroll-contain text-center ${busy ? "pb-3" : "py-3"}`}>
          {!busy && (
            <div className="flex justify-center" aria-hidden="true">
              {phase === "success" ? <motion.div initial={{ scale: reduced ? 1 : 0.75, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }} className="spv-radius-pill bg-status-success-bg p-5 text-status-success-fg"><CheckCircle2 className="size-16" /></motion.div>
                : <TriangleAlert className="size-16 text-status-danger-fg" />}
            </div>
          )}
          <p role={phase === "failed" ? "alert" : "status"} aria-live="polite" className="break-words spv-text-body ">
            {phase === "uploading" ? progress === 100 ? "Memeriksa bukti di server…" : `Mengunggah bukti ${progress ?? 0}%` : phase === "saving" ? "Memastikan catatan tersimpan di server…"
              : phase === "success" ? "Membuka riwayat pengeluaran…" : error}
          </p>
          {phase === "uploading" && <Progress value={progress ?? 0} aria-label="Progres unggah bukti pengeluaran" />}
          {phase === "failed" && <div className="flex gap-3"><Button type="button" variant="outline" onClick={onCancel} className="flex-1 px-2 spv-text-label">Kembali ke Form</Button>
            <Button type="button" onClick={onConfirm} className="flex-1">Coba Lagi</Button></div>}
        </motion.div>}
      </AnimatePresence>
    </SupervisorDialogContent>
  </Dialog></MotionConfig>;
}
