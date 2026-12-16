"use client";

import { CachedAsyncStateView } from "@/shared/components/ui/CachedAsyncStateView";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  CATEGORY_LABELS,
  PERIOD_TOTAL_TITLES,
  formatFinanceDate,
  formatFinanceRupiah,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type {
  ExpensePeriod,
  OfficeExpenseSummary,
} from "@/workspaces/office/features/finance/types/expense.types";

export interface OfficeFinanceSummarySectionProps {
  period: ExpensePeriod;
  periodLabel: string;
  hasProject: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  data: OfficeExpenseSummary | undefined;
  onRetry: () => void;
}

function SummaryLoadingSkeleton() {
  return (
    <div
      className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
      aria-busy="true"
      aria-label="Memuat ringkasan pengeluaran"
    >
      <div className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-5/6" />
      </div>
    </div>
  );
}

export function OfficeFinanceSummarySection({
  period,
  periodLabel,
  hasProject,
  isLoading,
  isFetching,
  isError,
  error,
  data,
  onRetry,
}: OfficeFinanceSummarySectionProps) {
  return (
    <section aria-label="Ringkasan pengeluaran">
      <CachedAsyncStateView
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        error={error}
        data={hasProject ? data : undefined}
        isEmpty={(summary) => summary.totalTransactions === 0 || summary.categories.length === 0}
        onRetry={onRetry}
        loadingFallback={<SummaryLoadingSkeleton />}
        noticeClassName="mb-3 rounded-lg border border-border bg-surface-active/60 px-3.5 py-2 text-xs text-text-secondary"
        emptyTitle={hasProject ? "Belum ada pengeluaran" : "Belum ada proyek"}
        emptyDescription={
          hasProject
            ? `Belum ada pengeluaran tercatat untuk periode ${periodLabel}.`
            : "Pilih proyek untuk melihat ringkasan pengeluaran."
        }
      >
        {(summary) => (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-4 sm:p-5">
              <div>
                <p className="text-xs font-medium text-text-secondary">
                  {PERIOD_TOTAL_TITLES[period]}
                </p>
                <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                  {formatFinanceRupiah(summary.totalAmount)}
                </p>
              </div>
              <div className="mt-4 space-y-1 border-t border-border/70 pt-3 text-xs text-text-secondary">
                <p className="font-medium text-text-primary">
                  {summary.totalTransactions} transaksi tercatat
                </p>
                <p className="text-text-muted">
                  Rentang aktif:{" "}
                  {summary.dateFrom === summary.dateTo
                    ? formatFinanceDate(summary.dateFrom)
                    : `${formatFinanceDate(summary.dateFrom)} – ${formatFinanceDate(summary.dateTo)}`}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-text-primary">Rincian per kategori</h2>
                <span className="text-xs text-text-muted">{periodLabel}</span>
              </div>
              <ul className="mt-3.5 space-y-3.5">
                {summary.categories.map((item) => {
                  const pct = Math.min(100, Math.max(0, Math.round(item.percentage)));
                  const label = CATEGORY_LABELS[item.category];
                  return (
                    <li key={item.category}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium text-text-secondary">{label}</span>
                        <span className="shrink-0 font-semibold text-text-primary">
                          {formatFinanceRupiah(item.amount)}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Proporsi kategori ${label} sebesar ${pct}%`}
                        className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-active"
                      >
                        <div
                          className="h-full rounded-full bg-text-primary transition-[width] duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-text-muted">
                        {item.count} transaksi · {item.percentage}%
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </CachedAsyncStateView>
    </section>
  );
}
