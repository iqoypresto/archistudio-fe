"use client";

import { useState } from "react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { useOfficeReportsQuery } from "@/hooks/report.hooks";
import { OfficeReportTable } from "./OfficeReportTable";

export { PeriodMonthlyPreviewPanel } from "./PeriodMonthlyPreviewPanel";

export function PeriodDailyPreviewPanel({
  projectId,
  fromDate,
  toDate,
  validRange,
}: {
  projectId: string;
  fromDate: string;
  toDate: string;
  validRange: boolean;
}) {
  const rangeKey = `${projectId}:${fromDate}:${toDate}`;
  const [pagination, setPagination] = useState({ rangeKey, page: 1, pageSize: 10 });
  const page = pagination.rangeKey === rangeKey ? pagination.page : 1;
  const pageSize = pagination.pageSize;

  const reportsQuery = useOfficeReportsQuery(
    {
      projectId,
      dateFrom: fromDate,
      dateTo: toDate,
      page,
      pageSize,
      sortBy: "reportDate",
      sortOrder: "desc",
    },
    Boolean(projectId && fromDate && toDate && validRange),
    { keepPreviousData: true },
  );

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-semibold text-text-primary">
          Laporan Masuk pada Rentang Terpilih
        </h2>
        <span className="text-xs text-text-muted">
          {reportsQuery.data?.meta.totalItems ?? 0} laporan terkirim
        </span>
      </div>

      <AsyncStateView
        bare
        isLoading={reportsQuery.isLoading}
        isError={reportsQuery.isError}
        error={reportsQuery.error}
        data={reportsQuery.data}
        isEmpty={(res) => res.data.length === 0}
        onRetry={() => void reportsQuery.refetch()}
        emptyTitle="Belum ada laporan terkirim pada rentang ini"
        emptyDescription="Area wajib lapor tanpa laporan akan ditandai 'Belum lapor' saat PDF diunduh."
      >
        {(res) => (
          <OfficeReportTable
            data={res.data}
            meta={res.meta}
            bare
            onPageChange={(nextPage) => setPagination((prev) => ({ ...prev, rangeKey, page: nextPage }))}
            onPageSizeChange={(nextSize) => setPagination({ rangeKey, page: 1, pageSize: nextSize })}
            isUpdating={reportsQuery.isPlaceholderData}
          />
        )}
      </AsyncStateView>
    </section>
  );
}
