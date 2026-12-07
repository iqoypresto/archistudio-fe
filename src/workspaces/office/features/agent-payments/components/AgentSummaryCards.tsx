import { formatRupiahBigInt } from "@/shared/lib/formatters";
import type { AgentGlobalSummary } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentSummaryCardsProps {
  summary?: AgentGlobalSummary;
}

export function AgentSummaryCards({ summary }: AgentSummaryCardsProps) {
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
            BigInt(totalRemaining) > BigInt(0) ? "text-status-warning-fg" : "text-text-primary"
          }`}
        >
          {formatRupiahBigInt(totalRemaining)}
        </p>
        <p className="mt-1 text-xs text-text-muted">
          {unpaidCount + partialCount} Agent masih memiliki sisa kontrak
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-1 sm:p-4">
        <p className="text-xs text-text-secondary">Total Kontrak Agent</p>
        <p className="mt-2 truncate text-lg font-semibold tracking-tight text-text-primary sm:text-2xl">
          {formatRupiahBigInt(totalContract)}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">
          {totalAgents} Agent · {partialCount} cicilan · {unpaidCount} belum bayar
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:order-3 sm:p-4">
        <p className="text-xs text-text-secondary">Sudah Dibayarkan</p>
        <p className="mt-2 truncate text-lg font-semibold tracking-tight text-text-primary sm:text-2xl">
          {formatRupiahBigInt(totalPaid)}
        </p>
        <p className="mt-1 text-[11px] text-text-muted sm:text-xs">{paidCount} kontrak lunas</p>
      </div>
    </div>
  );
}
