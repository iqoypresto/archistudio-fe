"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { ManagerDialog, ManagerDialogContent } from "../../../shell/ManagerDialog";
import { closeManagerOverlayBeforeNavigation } from "../../../shell/use-manager-overlay-back";

export function ManagerReportInfoButton() {
  const [open, setOpen] = useState(false);
  const close = () => void closeManagerOverlayBeforeNavigation().then(() => setOpen(false));

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="manager-report-info-btn"
        aria-label="Informasi laporan area"
        title="Informasi laporan area"
        onClick={() => setOpen(true)}
      >
        <Info aria-hidden />
      </Button>
      <ManagerDialog open={open} onOpenChange={value => (value ? setOpen(true) : close())}>
        <ManagerDialogContent>
          <DialogHeader>
            <DialogTitle>Tentang Laporan Area</DialogTitle>
            <DialogDescription>
              Panduan singkat kewajiban rutin mingguan dan arsip laporan Site Manager.
            </DialogDescription>
          </DialogHeader>
          <dl className="manager-report-info-list">
            <div>
              <dt>Kewajiban</dt>
              <dd>Menampilkan laporan rutin mingguan yang belum dibuat beserta batas waktu kirimnya (Sabtu, 18.00 WIB).</dd>
            </div>
            <div>
              <dt>Laporan Mendesak</dt>
              <dd>Gunakan tombol Mendesak di tab Kewajiban untuk melaporkan kendala darurat di proyek berjalan kapan saja.</dd>
            </div>
            <div>
              <dt>Riwayat</dt>
              <dd>Menyimpan arsip seluruh laporan rutin dan mendesak yang sudah terkirim.</dd>
            </div>
          </dl>
          <Button type="button" className="manager-report-info-close" onClick={close}>
            Mengerti
          </Button>
        </ManagerDialogContent>
      </ManagerDialog>
    </>
  );
}
