"use client";

import { useState } from "react";
import { FileDown, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { Button } from "@/shared/components/ui/button";
import { useFetchSingleReportPdfMutation } from "@/workspaces/office/features/dashboard/hooks/dashboard.hooks";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

interface SingleReportPdfButtonProps {
  reportId: string;
  reportNumber: string;
}

export function SingleReportPdfButton({ reportId, reportNumber }: SingleReportPdfButtonProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const exportMutation = useFetchSingleReportPdfMutation();

  const triggerDownload = () => {
    exportMutation.mutate(
      { reportId, reportNumber },
      {
        onSuccess: (generated) => {
          setPreviewFile({
            id: `single-report-pdf:${reportId}:${Date.now()}`,
            fileName: generated.fileName,
            mimeType: "application/pdf",
            sizeBytes: generated.blob.size,
            uploadedAt: null,
            contentPath: "",
            blob: generated.blob,
          });
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : "Gagal menyiapkan PDF laporan ini.";
          toast.error(message, {
            action: { label: "Coba lagi", onClick: triggerDownload },
          });
        },
      },
    );
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={exportMutation.isPending}
        onClick={triggerDownload}
        title="Unduh dokumen PDF khusus laporan area ini beserta foto dokumentasinya"
        className="h-10 gap-1.5 border-border bg-surface px-3 text-xs text-text-primary hover:bg-surface-active sm:h-9"
      >
        {exportMutation.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : exportMutation.isError ? (
          <RotateCcw className="size-3.5" />
        ) : (
          <FileDown className="size-3.5" />
        )}
        {exportMutation.isPending
          ? "Menyiapkan PDF..."
          : exportMutation.isError
            ? "Coba Lagi PDF"
            : "Unduh PDF Laporan Ini"}
      </Button>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
