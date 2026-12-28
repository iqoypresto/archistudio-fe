"use client";
import { ManagerDialog, ManagerDialogContent } from "@/workspaces/fields/site-manager/shell/ManagerDialog";
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";

interface Props {
  mode: "send" | "exit" | null;
  onDismiss: () => void;
  onConfirm: () => void;
  areaLabel: string;
  period: string;
  values: ManagerReportValues;
  photos: ManagerPhoto[];
  uncertain: boolean;
  pending: boolean;
  saving?: boolean;
}

export function ManagerReportConfirmation({ mode, onDismiss, onConfirm, areaLabel, period, uncertain, pending, saving = false }: Props) {
  return (
    <ManagerDialog open={mode !== null} onOpenChange={open => { if (!open) onDismiss(); }}>
      <ManagerDialogContent className="manager-report-confirmation">
        <DialogHeader>
          <DialogTitle>{mode === "send" ? "Kirim laporan ini?" : "Keluar tanpa mengirim?"}</DialogTitle>
          <DialogDescription>
            {mode === "send"
              ? "Laporan yang sudah dikirim tidak dapat diedit kembali."
              : saving
                ? "Laporan sedang disimpan. Tunggu hingga selesai sebelum keluar."
                : uncertain
                  ? "Periksa dulu status pengiriman sebelum keluar."
                  : "Catatan yang belum dikirim akan dihapus."}
          </DialogDescription>
        </DialogHeader>
        {mode === "send" && (
          <div className="manager-report-confirm-meta">
            <strong>{areaLabel}</strong>
            <span>{period}</span>
          </div>
        )}
        <DialogFooter className="manager-report-confirm-footer">
          <Button type="button" variant="outline" disabled={pending} onClick={onDismiss}>
            {mode === "send" ? "Batal" : "Tetap Mengisi"}
          </Button>
          <Button type="button" className="manager-report-confirm-primary" disabled={pending || saving} onClick={onConfirm}>
            {saving ? "Menyimpan…" : pending ? "Memproses…" : mode === "send" ? "Kirim" : uncertain ? "Periksa status" : "Hapus & Keluar"}
          </Button>
        </DialogFooter>
      </ManagerDialogContent>
    </ManagerDialog>
  );
}
