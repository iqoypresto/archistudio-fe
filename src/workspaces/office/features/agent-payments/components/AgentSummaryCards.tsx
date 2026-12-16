import { Skeleton } from "@/shared/components/ui/skeleton";
import { formatRupiahBigInt } from "@/shared/lib/formatters";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import type {
  AgentGlobalSummary,
  ContractPayeeType,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentSummaryCardsProps {
  payeeType?: ContractPayeeType;
  summary?: AgentGlobalSummary;
  isLoading?: boolean;
  isError?: boolean;
}

export function AgentSummaryCards({
  payeeType = "AGENT",
  summary,
  isLoading = false,
  isError = false,
}: AgentSummaryCardsProps) {
  const { entityLabel } = getContractSubjectConfig(payeeType);

  if (isLoading && !summary) {
    return (
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5"
        aria-busy="true"
        aria-label={`Memuat ringkasan pembayaran ${entityLabel}`}
      >
        <div className="col-span-2 rounded-xl border border-border bg-surface p-3.5 sm:order-2 sm:col-span-1 sm:p-4">
          <p className="text-xs text-text-secondary">Sisa Belum Dibayar</p>
          <Skeleton className="mt-2 h-7 w-36" />
          <Skeleton className="mt-2 h-3.5 w-44" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-1 sm:p-4">
          <p className="text-xs text-text-secondary">Total Kontrak {entityLabel}</p>
          <Skeleton className="mt-2 h-7 w-32" />
          <Skeleton className="mt-2 h-3.5 w-40" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-3 sm:p-4">
          <p className="text-xs text-text-secondary">Sudah Dibayarkan</p>
          <Skeleton className="mt-2 h-7 w-32" />
          <Skeleton className="mt-2 h-3.5 w-28" />
        </div>
      </div>
    );
  }

  const showError = isError && !summary;
  const totalAgents = summary?.totalAgents ?? 0;
  const totalContract = summary?.totalContractAmount ?? "0";
  const totalPaid = summary?.totalPaidAmount ?? "0";
  const totalRemaining = summary?.totalRemainingAmount ?? "0";
  const unpaidCount = summary?.unpaidCount ?? 0;
  const partialCount = summary?.partiallyPaidCount ?? 0;
  const paidCount = summary?.paidCount ?? 0;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
      <div className="col-span-2 rounded-xl border border-border bg-surface p-3.5 sm:order-2 sm:col-span-1 sm:p-4">
        <p className="text-xs text-text-secondary">Sisa Belum Dibayar</p>
        <p
          className={`mt-2 truncate text-xl font-semibold tracking-tight sm:text-2xl ${
            !showError && BigInt(totalRemaining) > BigInt(0) ? "text-status-warning-fg" : "text-text-primary"
          }`}
        >
          {showError ? "—" : formatRupiahBigInt(totalRemaining)}
        </p>
        <p className="mt-1 text-xs text-text-muted">
          {showError
            ? "Gagal memuat ringkasan"
            : `${unpaidCount + partialCount} ${entityLabel} masih memiliki sisa kontrak`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-1 sm:p-4">
        <p className="text-xs text-text-secondary">Total Kontrak {entityLabel}</p>
        <p className="mt-2 truncate text-lg font-semibold tracking-tight text-text-primary sm:text-2xl">
          {showError ? "—" : formatRupiahBigInt(totalContract)}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">
          {showError
            ? "Gagal memuat ringkasan"
            : `${totalAgents} ${entityLabel} · ${partialCount} cicilan · ${unpaidCount} belum bayar`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-3 sm:p-4">
        <p className="text-xs text-text-secondary">Sudah Dibayarkan</p>
        <p className="mt-2 truncate text-lg font-semibold tracking-tight text-text-primary sm:text-2xl">
          {showError ? "—" : formatRupiahBigInt(totalPaid)}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">
          {showError ? "Gagal memuat ringkasan" : `${paidCount} kontrak lunas`}
        </p>
      </div>
    </div>
  );
}
