"use client";

import { useState } from "react";
import { Paperclip } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { Button } from "@/shared/components/ui/button";
import { formatIdDate } from "@/shared/lib/formatters";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import { getRoleLabel } from "@/core/auth/role";
import { getCommsDirectionLabel } from "@/workspaces/office/features/projects/schemas/comms.validation";
import type { CommsEntryItem } from "@/workspaces/office/features/projects/types/comms.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

interface CommsEntryRowProps {
  entry: CommsEntryItem;
  showDirection: boolean;
  canEdit: boolean;
  onEdit: (entry: CommsEntryItem) => void;
}

export function CommsEntryRow({ entry, showDirection, canEdit, onEdit }: CommsEntryRowProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);

  const handleOpenAttachment = () => {
    if (!entry.attachmentContentPath) return;
    openProjectFile(
      {
        id: entry.attachmentStoredFileId ?? entry.id,
        fileName: entry.attachmentName ?? "Lampiran",
        mimeType: entry.attachmentMime ?? "",
        sizeBytes: entry.attachmentBytes ?? 0,
        uploadedAt: entry.entryDate,
        contentPath: entry.attachmentContentPath,
      },
      setPreviewFile,
    );
  };

  return (
    <>
      <article className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-surface-input/30 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-muted">
            <span className="font-medium text-text-secondary">{formatIdDate(entry.entryDate)}</span>
            {showDirection && (
              <>
                <span>·</span>
                <span>{getCommsDirectionLabel(entry.direction)}</span>
              </>
            )}
            {entry.createdBy && (
              <>
                <span>·</span>
                <span>
                  {entry.createdBy.name} ({getRoleLabel(entry.createdBy.role)})
                </span>
              </>
            )}
          </div>
          <h3 className="text-sm font-semibold text-text-primary">{entry.subject}</h3>
          {entry.note && (
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-text-secondary">
              {entry.note}
            </p>
          )}
          {entry.attachmentContentPath && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleOpenAttachment}
                className="inline-flex min-h-10 max-w-full items-center gap-1.5 rounded-md border border-border bg-surface-input px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary md:min-h-0 md:px-2.5 md:py-1"
              >
                <Paperclip className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{entry.attachmentName ?? "Lampiran"}</span>
              </button>
            </div>
          )}
        </div>

        {canEdit && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 shrink-0 self-start px-3 text-xs text-text-secondary hover:text-text-primary md:h-8 md:px-2.5"
            onClick={() => onEdit(entry)}
          >
            Ubah
          </Button>
        )}
      </article>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
