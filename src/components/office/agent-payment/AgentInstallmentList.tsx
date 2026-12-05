"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Pencil, Phone, Plus } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ServerDataTable } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import {
  formatRupiahBigInt,
  getAgentStatusLabel,
  getAgentStatusTone,
} from "@/lib/validation/agent-payment.validation";
import type { PaginationMeta } from "@/types/api";
import type { AgentListItem, AgentPaymentItem } from "@/types/api/agent-payment.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";
import { AgentInstallmentRow, buildAgentInstallmentColumns } from "./AgentInstallmentRow";

const VOID_FILTER_OPTIONS = [
  { value: "ACTIVE_ONLY", label: "Transaksi Aktif" },
  { value: "ALL", label: "Semua (+ Void)" },
] as const;

interface AgentInstallmentListProps {
  agent: AgentListItem | null;
  payments?: AgentPaymentItem[];
  meta?: PaginationMeta;
  includeVoided: boolean;
  onToggleIncludeVoided: (value: boolean) => void;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onBackToList: () => void;
  onEditAgent: () => void;
  onAddPayment: () => void;
  onVoidPayment: (payment: AgentPaymentItem) => void;
}

export function AgentInstallmentList({
  agent,
  payments,
  meta,
  includeVoided,
  onToggleIncludeVoided,
  isLoading,
  isError,
  error,
  onRetry,
  onPageChange,
  onBackToList,
  onEditAgent,
  onAddPayment,
  onVoidPayment,
}: AgentInstallmentListProps) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const columns = useMemo(
    () => buildAgentInstallmentColumns({ onPreviewFile: setPreviewFile, onVoidPayment }),
    [onVoidPayment],
  );

  if (!agent) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed border-border bg-surface p-6 text-center text-sm text-text-secondary">
        Pilih salah satu Agent dari daftar untuk melihat detail kontrak, riwayat cicilan, dan catatan pribadi.
      </div>
    );
  }

  const isPaidOff = agent.contractStatus === "PAID";
  const contractBig = BigInt(agent.contractAmount);
  const paidBig = BigInt(agent.totalPaid);
  const paidPct =
    contractBig > BigInt(0)
      ? Math.min(100, Number((paidBig * BigInt(100)) / contractBig))
      : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border bg-surface-elevated/40 px-4 py-2.5 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBackToList}
          className="h-11 gap-1.5 px-3 text-xs text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="size-3.5" /> Kembali ke Daftar Agent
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
            <p className="flex items-center gap-1.5 text-xs text-text-muted">
              <Phone className="size-3.5" /> {agent.phone} · {agent.activePaymentCount} transaksi aktif
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onEditAgent} className="h-11 flex-1 gap-1.5 text-xs sm:h-9 sm:flex-none">
              <Pencil className="size-3.5" /> Edit Agent
            </Button>
            <Button type="button" size="sm" disabled={isPaidOff} onClick={onAddPayment} className="h-11 flex-1 gap-1.5 text-xs sm:h-9 sm:flex-none">
              <Plus className="size-3.5" /> {isPaidOff ? "Kontrak Lunas" : "Catat Pembayaran"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-border border-t border-border pt-3 tabular-nums sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-2 sm:py-0 sm:pr-4">
            <p className="text-xs text-text-muted">Nilai Kontrak</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">{formatRupiahBigInt(agent.contractAmount)}</p>
          </div>
          <div className="py-2 sm:px-4 sm:py-0">
            <p className="text-xs text-text-muted">Total Sudah Dibayar ({agent.activePaymentCount}×)</p>
            <p className="mt-1 text-sm font-semibold text-text-primary">{formatRupiahBigInt(agent.totalPaid)}</p>
          </div>
          <div className="py-2 sm:py-0 sm:pl-4">
            <p className="text-xs text-text-muted">Sisa Kontrak</p>
            <p className={`mt-1 text-sm font-semibold ${BigInt(agent.remaining) > BigInt(0) ? "text-status-warning-fg" : "text-text-primary"}`}>
              {formatRupiahBigInt(agent.remaining)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 tabular-nums">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted">Progres Pelunasan</span>
            <span className="font-semibold text-text-primary">{paidPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-active">
            <div className="h-full rounded-full bg-primary" style={{ width: `${paidPct}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-xs font-medium text-text-secondary">Riwayat Transaksi</span>
          <SegmentedControl
            ariaLabel="Filter tampilan transaksi void"
            options={VOID_FILTER_OPTIONS}
            value={includeVoided ? "ALL" : "ACTIVE_ONLY"}
            onChange={(val) => onToggleIncludeVoided(val === "ALL")}
          />
        </div>
      </div>

      <AsyncStateView
        bare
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
          <ServerDataTable
            columns={columns}
            data={list}
            getRowKey={(row) => row.id}
            getRowClassName={(row) => (row.status === "VOIDED" ? "opacity-65" : undefined)}
            renderMobileCard={(payment) => (
              <AgentInstallmentRow
                payment={payment}
                onPreviewFile={setPreviewFile}
                onVoidPayment={onVoidPayment}
              />
            )}
            meta={meta}
            bare
            onPageChange={onPageChange}
          />
        )}
      </AsyncStateView>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
