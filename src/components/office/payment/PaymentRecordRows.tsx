"use client";

import { useMemo, useState } from "react";
import { Eye, Pencil } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate, getTodayInJakarta } from "@/lib/utils/office-format";
import { openProjectFile } from "@/lib/utils/project-file";
import { formatCurrencyIdr } from "@/lib/validation/payment.validation";
import type { PaymentRecordItem } from "@/types/api/payment.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";
import { buildClientPaginationMeta, isPaymentRecordOverdue } from "./payment-priority.utils";

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

interface PaymentRecordRowsProps {
  items: PaymentRecordItem[];
  onEditRecord: (record: PaymentRecordItem) => void;
}

function getStatusDisplay(record: PaymentRecordItem, today: string) {
  const isOverdue = isPaymentRecordOverdue(record, today);
  const tone = record.status === "PAID" ? "success" : isOverdue ? "danger" : "warning";
  const label =
    record.status === "PAID" ? "Sudah Dibayar" : isOverdue ? "Jatuh Tempo" : "Belum Dibayar";
  return { isOverdue, tone, label } as const;
}

export function PaymentRecordRows({ items, onEditRecord }: PaymentRecordRowsProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const today = getTodayInJakarta();

  const meta = buildClientPaginationMeta(items.length, page, pageSize);
  const paginatedItems = useMemo(() => {
    const start = (meta.page - 1) * meta.pageSize;
    return items.slice(start, start + meta.pageSize);
  }, [items, meta.page, meta.pageSize]);

  const openProof = (record: PaymentRecordItem) => {
    if (!record.proofContentPath) return;
    openProjectFile(
      {
        id: record.proofStoredFileId ?? record.id,
        fileName: record.proofFileName ?? "Bukti Pembayaran",
        mimeType: record.proofMimeType ?? "image/jpeg",
        sizeBytes: record.proofSizeBytes ?? 0,
        uploadedAt: record.recordDate,
        contentPath: record.proofContentPath,
      },
      setPreviewFile,
    );
  };

  const columns: DataColumn<PaymentRecordItem>[] = [
    {
      key: "amount",
      header: "Nominal",
      cell: (row) => (
        <span className="text-[13px] font-semibold text-text-primary">{formatCurrencyIdr(row.amount)}</span>
      ),
    },
    {
      key: "dates",
      header: "Tanggal & Jatuh Tempo",
      cell: (row) => {
        const { isOverdue } = getStatusDisplay(row, today);
        return (
          <div className="space-y-0.5">
            <p className="text-[13px] text-text-primary">{formatIdDate(row.recordDate)}</p>
            <p className={`text-xs ${isOverdue ? "font-medium text-status-danger-fg" : "text-text-muted"}`}>
              {row.dueDate
                ? `${isOverdue ? "Melewati jatuh tempo" : "Jatuh tempo"} ${formatIdDate(row.dueDate)}`
                : "Tanpa jatuh tempo"}
            </p>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const { tone, label } = getStatusDisplay(row, today);
        return <StatusIndicator tone={tone}>{label}</StatusIndicator>;
      },
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.proofContentPath && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Lihat bukti transfer"
              aria-label={`Lihat bukti transfer ${formatIdDate(row.recordDate)}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => openProof(row)}
            >
              <Eye className="size-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            title="Ubah catatan pembayaran"
            aria-label={`Ubah catatan pembayaran ${formatIdDate(row.recordDate)}`}
            className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
            onClick={() => onEditRecord(row)}
          >
            <Pencil className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <ServerDataTable
        columns={columns}
        data={paginatedItems}
        getRowKey={(row) => row.id}
        bare
        meta={meta}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        renderMobileCard={(record) => {
          const { isOverdue, tone, label } = getStatusDisplay(record, today);
          return (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-text-primary">{formatCurrencyIdr(record.amount)}</p>
                <StatusIndicator tone={tone} className="shrink-0 text-xs">{label}</StatusIndicator>
              </div>
              <div className="space-y-0.5 text-xs">
                <p className="text-text-secondary">Tanggal: {formatIdDate(record.recordDate)}</p>
                <p className={isOverdue ? "font-medium text-status-danger-fg" : "text-text-muted"}>
                  {record.dueDate
                    ? `${isOverdue ? "Melewati jatuh tempo" : "Jatuh tempo"} ${formatIdDate(record.dueDate)}`
                    : "Tanpa jatuh tempo"}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                {record.proofContentPath && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openProof(record)}
                    className="h-11 flex-1 gap-1.5 text-xs text-text-primary"
                  >
                    <Eye className="size-3.5" /> Lihat Bukti
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-11 flex-1 text-xs text-text-primary"
                  onClick={() => onEditRecord(record)}
                >
                  Ubah Catatan
                </Button>
              </div>
            </div>
          );
        }}
      />

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
