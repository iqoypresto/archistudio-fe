"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Eye, FileText, Trash2 } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { formatIdDate } from "@/lib/utils/office-format";
import { canPreviewProjectFile, openProjectFile } from "@/lib/utils/project-file";
import type { PaginationMeta } from "@/types/api";
import type { ProjectDocumentItem } from "@/types/api/project-document.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

interface DocumentOutListProps {
  items: ProjectDocumentItem[];
  canMutate: boolean;
  onDelete: (doc: ProjectDocumentItem) => void;
}

function toPreviewItem(doc: ProjectDocumentItem): ProjectFilePreviewItem {
  return {
    id: doc.id,
    fileName: doc.fileName,
    mimeType: doc.mimeType,
    sizeBytes: doc.sizeBytes,
    uploadedAt: doc.uploadedAt,
    contentPath: doc.contentPath,
  };
}

function buildMeta(totalItems: number, page: number, pageSize: number): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

export function DocumentOutList({ items, canMutate, onDelete }: DocumentOutListProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const meta = buildMeta(items.length, page, pageSize);
  const paginatedItems = useMemo(() => {
    const start = (meta.page - 1) * meta.pageSize;
    return items.slice(start, start + meta.pageSize);
  }, [items, meta.page, meta.pageSize]);

  const columns: DataColumn<ProjectDocumentItem>[] = [
    {
      key: "fileName",
      header: "Nama Dokumen",
      cellClassName: "max-w-md",
      cell: (doc) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <FileText className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
          <span className="truncate text-[13px] font-medium text-text-primary">{doc.fileName}</span>
        </div>
      ),
    },
    {
      key: "uploadedAt",
      header: "Diunggah & Ukuran",
      cell: (doc) => (
        <span className="text-xs text-text-secondary">
          {formatIdDate(doc.uploadedAt)} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
        </span>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (doc) => {
        const item = toPreviewItem(doc);
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              title={`Pratinjau atau unduh ${doc.fileName}`}
              aria-label={`Pratinjau atau unduh ${doc.fileName}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => openProjectFile(item, setPreviewFile)}
            >
              <Eye className="size-4" />
            </Button>
            {canMutate && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                title={`Hapus permanen ${doc.fileName}`}
                aria-label={`Hapus permanen ${doc.fileName}`}
                className="h-8 w-8 p-0 focus-visible:ring-2"
                onClick={() => onDelete(doc)}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <ServerDataTable
        columns={columns}
        data={paginatedItems}
        getRowKey={(doc) => doc.id}
        bare
        meta={meta}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        renderMobileCard={(doc) => {
          const item = toPreviewItem(doc);
          const previewable = canPreviewProjectFile(item);
          return (
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <FileText className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[13px] font-medium text-text-primary">{doc.fileName}</p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {formatIdDate(doc.uploadedAt)} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openProjectFile(item, setPreviewFile)}
                  className="h-11 flex-1 gap-1.5 text-xs text-text-primary"
                >
                  {previewable ? <Eye className="size-3.5" /> : <ExternalLink className="size-3.5" />}
                  {previewable ? "Lihat / Unduh" : "Buka / Unduh"}
                </Button>
                {canMutate && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="h-11 shrink-0 px-3.5 text-xs"
                    onClick={() => onDelete(doc)}
                  >
                    Hapus
                  </Button>
                )}
              </div>
            </div>
          );
        }}
      />

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
