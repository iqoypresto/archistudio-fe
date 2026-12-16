import { useState } from "react";
import { Eye } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { ModalNoteBox } from "@/shared/components/ui/ModalContextStrip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useFetchDailyReportPdfMutation } from "@/workspaces/office/features/dashboard/hooks/dashboard.hooks";
import { useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { ApiError } from "@/core/api/api-error";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { PdfExportReadinessPanel } from "./PdfExportReadinessPanel";

interface PdfExportDialogProps {
  isOpen: boolean;
  defaultProjectId?: string;
  defaultDate?: string;
  onClose: () => void;
}

export function PdfExportDialog({
  isOpen,
  defaultProjectId = "",
  defaultDate = "",
  onClose,
}: PdfExportDialogProps) {
  const [selectedProjectId, setSelectedProjectId] = useState(defaultProjectId);
  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const { data: projectsRes } = useProjectsQuery({ page: 1, pageSize: 100 });
  const exportMutation = useFetchDailyReportPdfMutation();
  const projects = projectsRes?.data ?? [];
  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const selectedProjectLabel = selectedProject
    ? `${selectedProject.code} · ${selectedProject.name}`
    : selectedProjectId
      ? "Memuat proyek..."
      : "Pilih proyek";
  const missingAreas =
    exportMutation.error instanceof ApiError
      ? exportMutation.error.fields?.filter((field) => field.field === "missingAreas") ?? []
      : [];
  const exportErrorMessage =
    exportMutation.error instanceof Error
      ? exportMutation.error.message
      : "Gagal membuat PDF laporan.";

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !selectedDate) return;
    exportMutation.mutate(
      {
        projectId: selectedProjectId,
        date: selectedDate,
        projectCode: selectedProject?.code,
      },
      {
        onSuccess: (generated) => {
          setPreviewFile({
            id: `daily-pdf:${selectedProjectId}:${selectedDate}:${Date.now()}`,
            fileName: generated.fileName,
            mimeType: "application/pdf",
            sizeBytes: generated.blob.size,
            uploadedAt: null,
            contentPath: "",
            blob: generated.blob,
          });
        },
      },
    );
  };

  return (
    <>
      <Dialog open={isOpen && !previewFile} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handlePreview} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Export Rekap Harian Proyek</DialogTitle>
              <DialogDescription className="text-xs">
                Menggabungkan seluruh area wajib lapor dalam satu proyek &amp; tanggal beserta foto 2 kolom dan paraf. Untuk mengunduh 1 area saja, buka halaman Detail Laporan terkait.
              </DialogDescription>
            </DialogHeader>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pdfProjectId" className="text-xs font-medium">
                Proyek
              </Label>
              <Select
                value={selectedProjectId}
                onValueChange={(val: string | null) => {
                  setSelectedProjectId(val ?? "");
                  exportMutation.reset();
                }}
              >
                <SelectTrigger id="pdfProjectId" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                  <SelectValue placeholder="Pilih proyek">{selectedProjectLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.code} · {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pdfDate" className="text-xs font-medium">
                Tanggal Laporan
              </Label>
              <Input
                id="pdfDate"
                type="date"
                required
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  exportMutation.reset();
                }}
                className="h-11 tabular-nums sm:h-9 sm:text-xs"
              />
            </div>
          </div>

          <PdfExportReadinessPanel
            projectId={selectedProjectId}
            date={selectedDate}
            projectStatus={selectedProject?.status}
          />

          {exportMutation.isError && (
            <ModalNoteBox tone="danger">
              <p className="font-medium">{exportErrorMessage}</p>
              {missingAreas.length > 0 && (
                <ul className="mt-1.5 list-inside list-disc space-y-0.5">
                  {missingAreas.map((area, index) => (
                    <li key={`${area.message}-${index}`}>{area.message}</li>
                  ))}
                </ul>
              )}
            </ModalNoteBox>
          )}

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-11 sm:h-9">
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={exportMutation.isPending || !selectedProjectId || !selectedDate}
                className="h-11 gap-1.5 sm:h-9"
              >
                <Eye className="size-3.5" />
                {exportMutation.isPending ? "Menyiapkan PDF..." : "Pratinjau & Unduh PDF"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
