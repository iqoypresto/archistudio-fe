"use client";

import { Eye } from "lucide-react";
import type { PaginationMeta } from "@/core/types/api.types";
import { Button } from "@/shared/components/ui/button";
import { CachedAsyncStateView } from "@/shared/components/ui/CachedAsyncStateView";
import {
  CATEGORY_LABELS,
  extractExpenseProofPhotos,
  formatFinanceDate,
  formatFinanceRupiah,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type { ExpenseItem } from "@/workspaces/office/features/finance/types/expense.types";

export interface OfficeFinanceHistorySectionProps {
  periodLabel: string;
  hasProject: boolean;
  hasActiveSecondaryFilters: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  error: unknown;
  items: ExpenseItem[] | undefined;
  pagination: PaginationMeta | undefined;
  page: number;
  onPageChange: (page: number) => void;
  onOpenProof: (item: ExpenseItem) => void;
  onRetry: () => void;
  onResetFilters: () => void;
}

export function OfficeFinanceHistorySection({
  periodLabel,
  hasProject,
  hasActiveSecondaryFilters,
  isLoading,
  isFetching,
  isPlaceholderData,
  isError,
  error,
  items,
  pagination,
  page,
  onPageChange,
  onOpenProof,
  onRetry,
  onResetFilters,
}: OfficeFinanceHistorySectionProps) {
  const totalCount = pagination?.totalItems;
  const subtitle = hasProject
    ? `Periode ${periodLabel}${typeof totalCount === "number" ? ` · ${totalCount} transaksi` : ""}. Bukti transaksi dapat dibuka untuk ditinjau.`
    : "Pilih proyek untuk melihat riwayat pengeluaran.";

  return (
    <section
      aria-label="Riwayat pengeluaran"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="border-b border-border p-4 sm:px-5">
        <h2 className="text-sm font-semibold text-text-primary">Riwayat pengeluaran</h2>
        <p className="mt-1 text-xs text-text-muted">{subtitle}</p>
      </div>

      <CachedAsyncStateView
        isLoading={isLoading}
        isFetching={isFetching}
        isPlaceholderData={isPlaceholderData}
        isError={isError}
        error={error}
        data={hasProject ? items : undefined}
        isEmpty={(list) => list.length === 0}
        onRetry={onRetry}
        noticeClassName="border-b border-border bg-surface-active/60 px-4 py-2 text-xs text-text-secondary sm:px-5"
        emptyTitle={hasProject ? "Belum ada pengeluaran" : "Belum ada proyek"}
        emptyDescription={
          hasProject
            ? `Tidak ada riwayat pengeluaran pada periode ${periodLabel}.`
            : "Daftar proyek akan tampil di sini setelah tersedia."
        }
        emptyAction={
          hasProject && hasActiveSecondaryFilters ? (
            <Button
              type="button"
              variant="outline"
              className="h-11 px-4 text-xs sm:h-9"
              onClick={onResetFilters}
            >
              Reset Filter
            </Button>
          ) : undefined
        }
      >
        {(rows) => (
          <>
            <ul className="divide-y divide-border/70">
              {rows.map((item) => {
                const proofCount = extractExpenseProofPhotos(item).length;
                const proofLabel =
                  proofCount > 1 ? `Lihat Bukti (${proofCount})` : "Lihat Bukti";

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-surface-active px-2 py-0.5 text-xs font-medium text-text-secondary">
                          {CATEGORY_LABELS[item.category]}
                        </span>
                        <span className="text-xs text-text-muted">
                          {formatFinanceDate(item.expenseDate)}
                        </span>
                      </div>
                      <p className="break-words text-sm font-medium text-text-primary">
                        {item.description}
                      </p>
                      <p className="text-xs text-text-muted">
                        {item.area.code} · {item.area.name} · {item.supervisor.name}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <span className="text-sm font-semibold text-text-primary">
                        {formatFinanceRupiah(item.amount)}
                      </span>
                      {proofCount > 0 ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="h-11 shrink-0 gap-1.5 px-3 text-xs sm:h-9"
                          onClick={() => onOpenProof(item)}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          <span>{proofLabel}</span>
                        </Button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            {pagination && pagination.totalPages > 1 ? (
              <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs sm:px-5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 px-3 text-xs sm:h-9"
                  disabled={page <= 1 || isFetching}
                  onClick={() => onPageChange(page - 1)}
                >
                  Sebelumnya
                </Button>
                <span className="text-text-secondary">
                  Hal {pagination.page} / {pagination.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 px-3 text-xs sm:h-9"
                  disabled={page >= pagination.totalPages || isFetching}
                  onClick={() => onPageChange(page + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            ) : null}
          </>
        )}
      </CachedAsyncStateView>
    </section>
  );
}
