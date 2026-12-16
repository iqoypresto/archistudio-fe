"use client";

import { CheckCircle2, TriangleAlert } from "lucide-react";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";

export function FinalSubmitDialog({ open, onOpenChange, onConfirm, busy, projectName, areaName, reportDate, reportType, photoCount, late }: {
  open: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void; busy: boolean;
  projectName: string; areaName: string; reportDate: string; reportType: "WORK" | "NO_WORK"; photoCount: number; late: boolean;
}) {
  const StatusIcon = late ? TriangleAlert : CheckCircle2;
  return <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
    <SupervisorDialogContent role="alertdialog" aria-labelledby="final-submit-title" aria-describedby="final-submit-description" showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto gap-4 border border-[var(--spv-project-border)] bg-[var(--spv-popover)] text-[var(--spv-project-text-heading)]">
      <DialogHeader>
        <DialogTitle id="final-submit-title" className="spv-text-heading font-bold text-[var(--spv-project-text-heading)]">Kirim laporan ini sekarang?</DialogTitle>
        <DialogDescription id="final-submit-description" className="text-[var(--spv-project-text-secondary)]">Foto akan diunggah dan laporan akan disimpan. Setelah terkirim, laporan tercatat untuk tanggal ini.</DialogDescription>
      </DialogHeader>
      <dl className="space-y-2 spv-radius-control border border-[var(--spv-project-border)] bg-white px-3 py-3 spv-text-label">
        <div><dt className="spv-text-label text-[var(--spv-project-text-secondary)]">Proyek</dt><dd className="break-words font-semibold">{projectName}</dd></div>
        <div><dt className="spv-text-label text-[var(--spv-project-text-secondary)]">Area dan tanggal</dt><dd className="break-words font-semibold">{areaName} · {reportDate}</dd></div>
        <div><dt className="spv-text-label text-[var(--spv-project-text-secondary)]">Isi laporan</dt><dd className="font-semibold">{reportType === "WORK" ? "Ada Pekerjaan" : "Tidak Ada Pekerjaan"} · {photoCount} foto</dd></div>
      </dl>
      <div role={late ? "note" : "status"} className={`flex items-start gap-2 spv-radius-control border p-3 spv-text-label ${late ? "border-[var(--spv-status-warning-fg)] bg-[var(--spv-status-warning-bg)] text-[var(--spv-status-warning-fg)]" : "border-[var(--spv-status-success-fg)] bg-[var(--spv-status-success-bg)] text-[var(--spv-status-success-fg)]"}`}>
        <StatusIcon aria-hidden="true" className="mt-1 size-4 shrink-0" />
        <p>{late
          ? "Batas waktu pukul 17.00 sudah terlewati. Laporan ini akan dicatat terlambat."
          : "Batas pukul 17.00 belum terlewati. Status akhir mengikuti waktu yang dicatat server."}</p>
      </div>
      <DialogFooter className="grid grid-cols-2 gap-2 border-[var(--spv-project-border)] bg-[var(--spv-muted)]">
        <Button type="button" variant="outline" disabled={busy} onClick={() => onOpenChange(false)} className="spv-touch min-w-0 w-full whitespace-nowrap border-[var(--spv-project-border)] bg-white px-2 spv-text-label text-[var(--spv-project-action)] hover:bg-[var(--spv-primary-soft)]">Batal</Button>
        <Button type="button" disabled={busy} className="spv-touch min-w-0 w-full whitespace-nowrap bg-[var(--spv-project-nav-active-end)] px-2 spv-text-label text-white hover:bg-[var(--spv-project-action-hover)]" onClick={onConfirm}>Kirim laporan</Button>
      </DialogFooter>
    </SupervisorDialogContent>
  </Dialog>;
}
