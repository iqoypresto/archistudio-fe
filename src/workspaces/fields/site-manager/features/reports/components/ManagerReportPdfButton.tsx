"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import type { ManagerPdfKind } from "../api/manager-pdf.api";
import { useManagerPdfDownload } from "../hooks/use-manager-pdf-download";
import { ManagerPdfDownloadDialog } from "./ManagerPdfDownloadDialog";

export function ManagerReportPdfButton({ reportId, kind = "site-manager", reportLabel }: {
  reportId: string;
  kind?: ManagerPdfKind;
  reportLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pdf = useManagerPdfDownload(reportId, kind);
  function close() { pdf.cancel(); setOpen(false); }
  return <>
    <Button type="button" variant="outline" className="manager-report-pdf-trigger" aria-label="Unduh laporan sebagai PDF" aria-haspopup="dialog" onClick={() => { pdf.reset(); setOpen(true); }}><Download aria-hidden />PDF</Button>
    <ManagerPdfDownloadDialog open={open} state={pdf.state} transfer={pdf.transfer} error={pdf.error} reportLabel={reportLabel} onClose={close} onDownload={() => void pdf.download()} />
  </>;
}
