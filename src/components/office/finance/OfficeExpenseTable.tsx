"use client";

import { Eye } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/components/field/finance/ExpenseFormCard";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate } from "@/lib/utils/office-format";
import { openProjectFile } from "@/lib/utils/project-file";
import type { PaginationMeta } from "@/types/api";
import type { ExpenseCategory, ExpenseItem } from "@/types/api/expense.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";

const formatRupiah = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));

const getCategoryLabel = (category: ExpenseCategory) =>
  EXPENSE_CATEGORIES.find((entry) => entry.value === category)?.label ?? category;

function renderRevisionStatus(item: ExpenseItem) {
  if ((item.revisionRequests?.length ?? 0) > 0) {
    return <StatusIndicator tone="danger">Perlu Revisi</StatusIndicator>;
  }
  if (item.revisionNo > 0) {
    return <StatusIndicator tone="info">Direvisi</StatusIndicator>;
  }
  return <StatusIndicator tone="success">Terkirim</StatusIndicator>;
}

function previewExpenseProof(item: ExpenseItem, onPreviewFile: (file: ProjectFilePreviewItem) => void) {
  openProjectFile(
    {
      id: item.proofStoredFileId,
      fileName: `bukti-${item.expenseDate.slice(0, 10)}.jpg`,
      mimeType: "image/jpeg",
      sizeBytes: 0,
      uploadedAt: null,
      contentPath: item.proofContentPath,
    },
    onPreviewFile,
  );
}

function buildColumns(onPreviewFile: (file: ProjectFilePreviewItem) => void): DataColumn<ExpenseItem>[] {
  return [
    {
      key: "date",
      header: "Tanggal",
      cell: (row) => <span className="text-[13px] font-medium text-text-primary">{formatIdDate(row.expenseDate)}</span>,
    },
    {
      key: "projectArea",
      header: "Proyek & Area",
      cellClassName: "whitespace-normal max-w-[220px]",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">{row.project.name}</p>
          <p className="text-xs text-text-secondary">
            {row.project.code} · {row.area.code} {row.area.name}
          </p>
        </div>
      ),
    },
    {
      key: "supervisor",
      header: "Pengawas",
      cell: (row) => <span className="text-[13px] text-text-primary">{row.supervisor.name}</span>,
    },
    {
      key: "categoryDesc",
      header: "Kategori & Keterangan",
      cellClassName: "whitespace-normal max-w-[260px]",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">{getCategoryLabel(row.category)}</p>
          <p className="line-clamp-2 text-xs text-text-secondary">{row.description}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Nominal",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => <span className="text-[13px] font-semibold text-text-primary">{formatRupiah(row.amount)}</span>,
    },
    {
      key: "status",
      header: "Status Revisi",
      cell: (row) => renderRevisionStatus(row),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="icon"
            title="Lihat bukti pengeluaran"
            aria-label={`Lihat bukti pengeluaran ${row.description}`}
            className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
            onClick={() => previewExpenseProof(row, onPreviewFile)}
          >
            <Eye className="size-4" />
          </Button>
        </div>
      ),
    },
  ];
}

function OfficeExpenseMobileCard({
  row,
  onPreviewFile,
}: {
  row: ExpenseItem;
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">
            {getCategoryLabel(row.category)} · {formatRupiah(row.amount)}
          </p>
          <p className="mt-0.5 text-xs text-text-muted">{formatIdDate(row.expenseDate)}</p>
        </div>
        <div className="shrink-0">{renderRevisionStatus(row)}</div>
      </div>

      <div className="space-y-0.5 text-xs">
        <p className="font-medium text-text-primary">
          {row.project.name} · <span className="text-text-secondary">{row.area.code} {row.area.name}</span>
        </p>
        <p className="text-text-muted">Pengawas: {row.supervisor.name}</p>
        <p className="text-text-secondary">{row.description}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-11 w-full gap-1.5 text-xs"
        onClick={() => previewExpenseProof(row, onPreviewFile)}
      >
        <Eye className="size-3.5" /> Lihat Bukti
      </Button>
    </div>
  );
}

export function OfficeExpenseTable({
  data,
  meta,
  onPageChange,
  onPageSizeChange,
  isUpdating = false,
  onPreviewFile,
}: {
  data: ExpenseItem[];
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isUpdating?: boolean;
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
}) {
  return (
    <ServerDataTable
      columns={buildColumns(onPreviewFile)}
      data={data}
      getRowKey={(row) => row.id}
      renderMobileCard={(row) => <OfficeExpenseMobileCard row={row} onPreviewFile={onPreviewFile} />}
      meta={meta}
      bare
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      isUpdating={isUpdating}
    />
  );
}
