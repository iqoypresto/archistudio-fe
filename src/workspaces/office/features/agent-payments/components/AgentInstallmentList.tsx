"use client";

import { useState } from "react";
import { ArrowLeft, Pencil, Phone, Plus } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { SegmentedControl } from "@/shared/components/ui/SegmentedControl";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { formatRupiahBigInt } from "@/shared/lib/formatters";
import {
  formatContractPhone,
  getContractSubjectConfig,
  hasContractPhone,
} from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import {
  getAgentStatusLabel,
  getAgentStatusTone,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import type { PaginationMeta } from "@/core/types/api.types";
import type {
  AgentListItem,
  AgentPaymentItem,
  ContractPayeeType,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { AgentInstallmentRow } from "./AgentInstallmentRow";

const PAYMENT_STATUS_FILTER_OPTIONS = [
  { value: "ACTIVE_ONLY", label: "Transaksi Aktif" },
  { value: "ALL", label: "Semua (+ Dibatalkan)" },
] as const;

interface AgentInstallmentListProps {
  payeeType?: ContractPayeeType;
  agent: AgentListItem | null;
  payments?: AgentPaymentItem[];
  meta?: PaginationMeta;
  includeCancelled: boolean;
  onToggleIncludeCancelled: (value: boolean) => void;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onBackToList: () => void;
  onEditAgent: () => void;
  onAddPayment: () => void;
  onCancelPayment: (payment: AgentPaymentItem) => void;
}

export function AgentInstallmentList({
  payeeType = "AGENT",
  agent,
  payments,
  meta,
  includeCancelled,
  onToggleIncludeCancelled,
  isLoading,
  isError,
  error,
  onRetry,
  onPageChange,
  onBackToList,
  onEditAgent,
  onAddPayment,
  onCancelPayment,
}: AgentInstallmentListProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const { entityLabel } = getContractSubjectConfig(payeeType);

  if (!agent) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-text-secondary">
        Pilih salah satu {entityLabel} dari daftar untuk melihat detail kontrak, riwayat cicilan, dan catatan pribadi.
      </div>
    );
  }

  const isPaidOff = agent.contractStatus === "PAID";
  const hasPhone = hasContractPhone(agent.phone);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border bg-canvas/40 px-4 py-2.5 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBackToList}
          className="h-11 gap-1.5 px-3 text-xs text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" /> Kembali ke Daftar {entityLabel}
        </Button>
      </div>

      <div className="space-y-3 border-b border-border p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-text-primary">{agent.name}</h2>
              <StatusIndicator tone={getAgentStatusTone(agent.contractStatus)}>
                {getAgentStatusLabel(agent.contractStatus)}
              </StatusIndicator>
            </div>
            <p
              className="flex items-center gap-1.5 text-xs text-text-muted"
              title={hasPhone ? undefined : "Nomor HP belum diisi"}
            >
              <Phone className="size-3.5" aria-hidden="true" />
              <span>{formatContractPhone(agent.phone)}</span>
              <span aria-hidden="true">·</span>
              <span>{agent.activePaymentCount} transaksi aktif</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onEditAgent} className="h-11 flex-1 gap-1.5 text-xs sm:h-9 sm:flex-none">
              <Pencil className="size-3.5" /> Edit {entityLabel}
            </Button>
            <Button type="button" size="sm" disabled={isPaidOff} onClick={onAddPayment} className="h-11 flex-1 gap-1.5 text-xs sm:h-9 sm:flex-none">
              <Plus className="size-3.5" /> {isPaidOff ? "Kontrak Lunas" : "Catat Pembayaran"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-canvas/40 p-3">
            <p className="text-[11px] text-text-muted">Nilai Kontrak</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">{formatRupiahBigInt(agent.contractAmount)}</p>
          </div>
          <div className="rounded-lg border border-border bg-canvas/40 p-3">
            <p className="text-[11px] text-text-muted">Total Sudah Dibayar ({agent.activePaymentCount}×)</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">{formatRupiahBigInt(agent.totalPaid)}</p>
          </div>
          <div className="rounded-lg border border-border bg-canvas/40 p-3">
            <p className="text-[11px] text-text-muted">Sisa Kontrak</p>
            <p className={`mt-1 text-sm font-semibold ${BigInt(agent.remaining) > BigInt(0) ? "text-status-warning-fg" : "text-text-primary"}`}>
              {formatRupiahBigInt(agent.remaining)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-xs font-medium text-text-secondary">Riwayat Transaksi</span>
          <SegmentedControl
            ariaLabel="Filter status transaksi pembayaran"
            options={PAYMENT_STATUS_FILTER_OPTIONS}
            value={includeCancelled ? "ALL" : "ACTIVE_ONLY"}
            onChange={(val) => onToggleIncludeCancelled(val === "ALL")}
          />
        </div>
      </div>

      <AsyncStateView
        isLoading={isLoading}
        isError={isError}
        error={error}
        data={payments}
        isEmpty={(list) => list.length === 0}
        onRetry={onRetry}
        emptyTitle="Belum ada riwayat pembayaran"
        emptyDescription="Catat cicilan atau pelunasan pertama beserta bukti transfernya."
      >
        {(list) => (
          <>
            <ul className="divide-y divide-border/70">
              {list.map((payment) => (
                <AgentInstallmentRow
                  key={payment.id}
                  payment={payment}
                  onPreviewFile={setPreviewFile}
                  onCancelPayment={onCancelPayment}
                />
              ))}
            </ul>

            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs sm:px-5">
                <Button type="button" variant="outline" size="sm" disabled={!meta.hasPreviousPage} onClick={() => onPageChange(meta.page - 1)} className="h-11 sm:h-9">
                  Sebelumnya
                </Button>
                <span className="text-text-muted">Hal {meta.page} / {meta.totalPages}</span>
                <Button type="button" variant="outline" size="sm" disabled={!meta.hasNextPage} onClick={() => onPageChange(meta.page + 1)} className="h-11 sm:h-9">
                  Berikutnya
                </Button>
              </div>
            )}
          </>
        )}
      </AsyncStateView>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
