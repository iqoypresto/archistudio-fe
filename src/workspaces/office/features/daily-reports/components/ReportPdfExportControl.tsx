"use client";

import { useState } from "react";
import { Files } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { PdfExportDialog } from "@/workspaces/office/features/dashboard/components/PdfExportDialog";

export function ReportPdfExportControl() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        title="Gabungkan laporan harian seluruh area wajib lapor dalam satu proyek & tanggal"
        className="h-11 w-full gap-1.5 border-border bg-surface px-3 text-xs text-text-primary hover:bg-surface-active sm:h-9 sm:w-auto"
        onClick={() => setOpen(true)}
      >
        <Files className="size-3.5" /> Export Rekap Harian Proyek
      </Button>
      {open && <PdfExportDialog isOpen onClose={() => setOpen(false)} />}
    </>
  );
}
