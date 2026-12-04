"use client";

import { useState } from "react";
import { Paperclip, Pencil } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { formatIdDate } from "@/lib/utils/office-format";
import { openProjectFile } from "@/lib/utils/project-file";
import { getRoleLabel } from "@/lib/utils/role";
import { getCommsDirectionLabel } from "@/lib/validation/comms.validation";
import type { PaginationMeta } from "@/types/api";
import type { CommsEntryItem } from "@/types/api/comms.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";

interface OfficeCommsTableProps {
  entries: CommsEntryItem[];
  meta?: PaginationMeta;
  showDirection: boolean;
  canEditEntry: (entry: CommsEntryItem) => boolean;
  onEdit: (entry: CommsEntryItem) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  isUpdating?: boolean;
}

function previewAttachment(
  entry: CommsEntryItem,
  onPreview: (file: ProjectFilePreviewItem) => void,
) {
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
    onPreview,
  );
}

export function OfficeCommsTable({
  entries,
  meta,
  showDirection,
  canEditEntry,
  onEdit,
  onPageChange,
  onPageSizeChange,
  isUpdating = false,
}: OfficeCommsTableProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);

  const columns: DataColumn<CommsEntryItem>[] = [
    {
      key: "date",
      header: "Tanggal",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">{formatIdDate(row.entryDate)}</p>
          {showDirection && (
            <p className="text-xs text-text-muted">{getCommsDirectionLabel(row.direction)}</p>
          )}
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subjek & Catatan",
      cellClassName: "whitespace-normal max-w-[340px]",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-semibold text-text-primary">{row.subject}</p>
          {row.note && (
            <p className="line-clamp-2 whitespace-pre-line text-xs text-text-secondary">{row.note}</p>
          )}
        </div>
      ),
    },
    {
      key: "createdBy",
      header: "Pencatat",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] text-text-primary">{row.createdBy.name}</p>
          <p className="text-xs text-text-muted">{getRoleLabel(row.createdBy.role)}</p>
        </div>
      ),
    },
    {
      key: "attachment",
      header: "Lampiran",
      cellClassName: "max-w-[200px]",
      cell: (row) =>
        row.attachmentContentPath ? (
          <button
            type="button"
            onClick={() => previewAttachment(row, setPreviewFile)}
            className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-surface-input px-2.5 py-1 text-xs text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary"
          >
            <Paperclip className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{row.attachmentName ?? "Lampiran"}</span>
          </button>
        ) : (
          <span className="text-xs text-text-muted">—</span>
        ),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) =>
        canEditEntry(row) ? (
          <div className="flex items-center justify-end">
            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Ubah catatan komunikasi"
              aria-label={`Ubah catatan komunikasi ${row.subject}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => onEdit(row)}
            >
              <Pencil className="size-4" />
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <>
      <ServerDataTable
        columns={columns}
        data={entries}
        getRowKey={(row) => row.id}
        bare
        meta={meta}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        isUpdating={isUpdating}
        renderMobileCard={(row) => (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted">
              <span className="font-medium text-text-secondary">{formatIdDate(row.entryDate)}</span>
              {showDirection && <span>· {getCommsDirectionLabel(row.direction)}</span>}
              <span>· {row.createdBy.name} ({getRoleLabel(row.createdBy.role)})</span>
            </div>
            <h3 className="text-sm font-semibold text-text-primary">{row.subject}</h3>
            {row.note && <p className="whitespace-pre-line text-xs text-text-secondary">{row.note}</p>}
            <div className="flex flex-col gap-2 pt-0.5 sm:flex-row">
              {row.attachmentContentPath && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-11 flex-1 gap-1.5 text-xs"
                  onClick={() => previewAttachment(row, setPreviewFile)}
                >
                  <Paperclip className="size-3.5" />
                  <span className="truncate">{row.attachmentName ?? "Lihat Lampiran"}</span>
                </Button>
              )}
              {canEditEntry(row) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-11 flex-1 text-xs"
                  onClick={() => onEdit(row)}
                >
                  Ubah Catatan
                </Button>
              )}
            </div>
          </div>
        )}
      />

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
