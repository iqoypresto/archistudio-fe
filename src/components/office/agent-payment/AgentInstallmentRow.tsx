"use client";

import { Ban, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate } from "@/lib/utils/office-format";
import { openProjectFile } from "@/lib/utils/project-file";
import { formatRupiahBigInt } from "@/lib/validation/agent-payment.validation";
import type { AgentPaymentItem } from "@/types/api/agent-payment.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";

interface AgentInstallmentRowProps {
  payment: AgentPaymentItem;
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
  onVoidPayment: (payment: AgentPaymentItem) => void;
}

function previewPaymentProof(
  payment: AgentPaymentItem,
  onPreviewFile: (file: ProjectFilePreviewItem) => void,
) {
  openProjectFile(
    {
      id: payment.proofStoredFileId,
      fileName: payment.proofFileName ?? "bukti-transfer.jpg",
      mimeType: payment.proofMimeType ?? "image/jpeg",
      sizeBytes: payment.proofSizeBytes ?? 0,
      uploadedAt: null,
      contentPath: payment.proofContentPath,
    },
    onPreviewFile,
  );
}

export function buildAgentInstallmentColumns({
  onPreviewFile,
  onVoidPayment,
}: {
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
  onVoidPayment: (payment: AgentPaymentItem) => void;
}): DataColumn<AgentPaymentItem>[] {
  return [
    {
      key: "amount",
      header: "Nominal",
      cell: (row) => {
        const isVoided = row.status === "VOIDED";
        return (
          <span
            className={`text-[13px] font-semibold ${isVoided ? "text-text-muted line-through" : "text-text-primary"}`}
          >
            {formatRupiahBigInt(row.amount)}
          </span>
        );
      },
    },
    {
      key: "paidAtNote",
      header: "Tanggal & Keterangan",
      cellClassName: "whitespace-normal max-w-[280px]",
      cell: (row) => {
        const isVoided = row.status === "VOIDED";
        return (
          <div className="space-y-0.5">
            <p className="text-[13px] text-text-primary">{formatIdDate(row.paidAt)}</p>
            {row.note && <p className="text-xs text-text-secondary">{row.note}</p>}
            {isVoided && row.voidReason && (
              <p className="text-xs text-status-danger-fg">Alasan void: {row.voidReason}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const isVoided = row.status === "VOIDED";
        return (
          <StatusIndicator tone={isVoided ? "muted" : "success"}>
            {isVoided ? "Dibatalkan (Void)" : "Tercatat"}
          </StatusIndicator>
        );
      },
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => {
        const isVoided = row.status === "VOIDED";
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              title="Lihat bukti transfer"
              aria-label={`Lihat bukti transfer ${formatIdDate(row.paidAt)}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => previewPaymentProof(row, onPreviewFile)}
            >
              <Eye className="size-4" />
            </Button>
            {!isVoided && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                title="Batalkan (Void) cicilan"
                aria-label={`Batalkan (Void) cicilan ${formatRupiahBigInt(row.amount)}`}
                onClick={() => onVoidPayment(row)}
                className="h-8 w-8 p-0 border-status-danger-fg/30 text-status-danger-fg hover:bg-status-danger-bg focus-visible:ring-2"
              >
                <Ban className="size-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];
}

export function AgentInstallmentRow({
  payment,
  onPreviewFile,
  onVoidPayment,
}: AgentInstallmentRowProps) {
  const isVoided = payment.status === "VOIDED";

  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`text-sm font-semibold ${isVoided ? "text-text-muted line-through" : "text-text-primary"}`}>
            {formatRupiahBigInt(payment.amount)}
          </p>
          <p className="mt-0.5 text-xs text-text-muted">Tanggal bayar: {formatIdDate(payment.paidAt)}</p>
        </div>
        <StatusIndicator tone={isVoided ? "muted" : "success"} className="shrink-0 text-xs">
          {isVoided ? "Dibatalkan (Void)" : "Tercatat"}
        </StatusIndicator>
      </div>

      {payment.note && <p className="text-xs text-text-secondary">{payment.note}</p>}
      {isVoided && payment.voidReason && (
        <p className="text-xs text-status-danger-fg">Alasan void: {payment.voidReason}</p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={`h-11 gap-1.5 text-xs ${isVoided ? "col-span-2" : ""}`}
          onClick={() => previewPaymentProof(payment, onPreviewFile)}
        >
          <Eye className="size-3.5" /> Lihat Bukti
        </Button>

        {!isVoided && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onVoidPayment(payment)}
            className="h-11 gap-1.5 border-status-danger-fg/30 text-xs text-status-danger-fg hover:bg-status-danger-bg"
          >
            <Ban className="size-3.5" /> Void
          </Button>
        )}
      </div>
    </div>
  );
}
