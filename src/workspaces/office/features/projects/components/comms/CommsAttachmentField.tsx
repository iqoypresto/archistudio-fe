"use client";

import type { ChangeEvent } from "react";
import { Eye, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import { COMMS_ATTACHMENT_ACCEPT } from "@/workspaces/office/features/projects/schemas/comms.validation";
import type { CommsAttachmentPayload } from "@/workspaces/office/features/projects/types/comms.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

interface CommsAttachmentFieldProps {
  attachment: CommsAttachmentPayload | null;
  existingContentPath?: string | null;
  isUploading: boolean;
  errorMessage: string | null;
  onSelectFile: (file: File) => void;
  onRemoveAttachment: () => void;
  onPreviewFile: (item: ProjectFilePreviewItem) => void;
}

export function CommsAttachmentField({
  attachment,
  existingContentPath,
  isUploading,
  errorMessage,
  onSelectFile,
  onRemoveAttachment,
  onPreviewFile,
}: CommsAttachmentFieldProps) {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onSelectFile(file);
  };

  const handleOpenExisting = () => {
    if (!attachment || !existingContentPath) return;
    openProjectFile(
      {
        id: attachment.storedFileId,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        sizeBytes: attachment.sizeBytes,
        uploadedAt: null,
        contentPath: existingContentPath,
      },
      onPreviewFile,
    );
  };

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-text-secondary">
        Lampiran (Opsional — 1 file PDF/Word/Excel, maks. 5 MB)
      </p>

      {attachment ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-input p-2.5 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <FileText className="h-4 w-4 shrink-0 text-text-secondary" />
            <div className="min-w-0">
              <p className="truncate font-medium text-text-primary">{attachment.fileName}</p>
              <p className="text-text-secondary">
                {Math.max(1, Math.round(attachment.sizeBytes / 1024))} KB
              </p>
              {existingContentPath && (
                <button
                  type="button"
                  onClick={handleOpenExisting}
                  className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-active md:mt-1 md:min-h-7 md:px-2"
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  Lihat lampiran
                </button>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Hapus lampiran"
            className="size-11 shrink-0 text-status-danger-fg md:size-8"
            onClick={onRemoveAttachment}
            title="Hapus lampiran"
            disabled={isUploading}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <Label
          htmlFor="comms-attachment-input"
          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-surface-input/70 px-3 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-white/25 hover:text-text-primary focus-within:ring-2 focus-within:ring-ring"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengunggah lampiran...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Pilih Lampiran (PDF / Word / Excel, maks. 5 MB)
            </>
          )}
          <Input
            id="comms-attachment-input"
            type="file"
            accept={COMMS_ATTACHMENT_ACCEPT}
            onChange={handleFileChange}
            disabled={isUploading}
            className="sr-only"
          />
        </Label>
      )}

      {errorMessage && <p className="text-status-danger-fg text-xs">{errorMessage}</p>}
    </div>
  );
}
