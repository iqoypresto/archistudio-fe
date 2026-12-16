"use client";
import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
import type { ManagerSubmitState } from "../hooks/use-manager-submission";
import { managerUploadProgress, managerTransferSize } from "../lib/manager-upload-progress";
import { ManagerReportUploadVisual } from "./ManagerReportUploadVisual";
import { ManagerReportSuccessOverlay } from "./ManagerReportSuccessOverlay";
interface Props { state: ManagerSubmitState; submittedAt?: string; submittedAtLabel?: string; photos: ManagerPhoto[]; areaLabel: string;
  error: string | null; onCancel: () => void; onCheck: () => void; onClose: () => void; confirmation: ReactNode; checking: boolean }
export function ManagerReportTransferOverlay(props: Props) {
  const { state, submittedAt, submittedAtLabel, photos, areaLabel, error, onCancel, onCheck, onClose, confirmation, checking } = props;
  const saving = state === "saving" || state === "submitted";
  const unknown = state === "unknown";
  const progress = managerUploadProgress(photos);
  return <Dialog open onOpenChange={open => { if (!open) { if (submittedAt) onClose(); else if (!saving && !unknown) onCancel(); } }}>
    <DialogContent showCloseButton={false} style={{ translate: "none" }} className="site-manager-portal manager-report-transfer">
      <DialogTitle className="sr-only">{submittedAt ? "Laporan terkirim" : "Mengirim laporan"}</DialogTitle>
      <DialogDescription className="sr-only">Status pengiriman laporan Site Manager.</DialogDescription>
      {submittedAt ? <ManagerReportSuccessOverlay submittedAtLabel={submittedAtLabel ?? submittedAt} areaLabel={areaLabel} photoCount={photos.length} onClose={onClose} /> : <>
        <header><h1 id="manager-transfer-title">{unknown ? "Memastikan pengiriman…" : "Mengirim Laporan…"}</h1></header>
        <div className="manager-transfer-body" aria-busy={!unknown}>
          <ManagerReportUploadVisual />
          {!unknown && <strong className="manager-transfer-percentage">{progress.percentage}%</strong>}
          <p role="status">{unknown ? error : saving ? "Menyimpan dan memastikan laporan…" : "Mengunggah data & foto dokumentasi…"}</p>
          {!unknown && <>
            <p className="manager-transfer-detail">{progress.ready} dari {progress.total} foto siap{progress.totalBytes > 0 && ` (${managerTransferSize(progress.uploadedBytes)} / ${managerTransferSize(progress.totalBytes)})`}</p>
            <div className="manager-transfer-track" role="progressbar" aria-label="Pengiriman laporan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percentage}>
              <span style={{ transform: `scaleX(${progress.percentage / 100})` }} />
            </div>
          </>}
          <p className="manager-transfer-detail">{unknown ? "Periksa status sebelum mengirim ulang agar laporan tidak terduplikasi." : "Mohon tetap buka aplikasi hingga proses selesai."}</p>
        </div>
        <footer>{unknown ? <Button type="button" disabled={checking} onClick={onCheck}>{checking ? "Memeriksa…" : "Periksa hasil pengiriman"}</Button>
          : <Button type="button" variant="outline" className="manager-transfer-cancel" disabled={saving} onClick={onCancel}>{saving ? "Menunggu konfirmasi penyimpanan…" : "Batalkan Pengiriman"}</Button>}</footer>
      </>}
      {confirmation}
    </DialogContent>
  </Dialog>;
}
