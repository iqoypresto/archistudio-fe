"use client";

import { Ban, Eye } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { formatIdDate } from "@/shared/lib/formatters";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import { formatRupiahBigInt } from "@/shared/lib/formatters";
import type { AgentPaymentItem } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

interface AgentInstallmentRowProps {
  payment: AgentPaymentItem;
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
  onCancelPayment: (payment: AgentPaymentItem) => void;
}

export function AgentInstallmentRow({
  payment,
  onPreviewFile,
  onCancelPayment,
}: AgentInstallmentRowProps) {
  const isCancelled = payment.status === "CANCELLED";

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={`text-sm font-semibold ${isCancelled ? "text-text-muted line-through" : "text-text-primary"}`}>
            {formatRupiahBigInt(payment.amount)}
          </p>
          <StatusIndicator tone={isCancelled ? "muted" : "success"}>
            {isCancelled ? "Dibatalkan" : "Tercatat"}
          </StatusIndicator>
        </div>
        <p className="text-xs text-text-muted">Tanggal bayar: {formatIdDate(payment.paidAt)}</p>
        {payment.note && <p className="text-xs text-text-secondary">{payment.note}</p>}
        {isCancelled && payment.cancelReason && (
          <p className="text-xs text-status-danger-fg">Alasan pembatalan: {payment.cancelReason}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-11 gap-1.5 text-xs sm:h-9"
          onClick={() =>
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
            )
          }
        >
          <Eye className="size-3.5" aria-hidden="true" /> Lihat Bukti
        </Button>

        {!isCancelled && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onCancelPayment(payment)}
            className="h-11 gap-1.5 border-status-danger-fg/30 text-xs text-status-danger-fg hover:bg-status-danger-bg sm:h-9"
          >
            <Ban className="size-3.5" aria-hidden="true" /> Batal Pembayaran
          </Button>
        )}
      </div>
    </li>
  );
}
