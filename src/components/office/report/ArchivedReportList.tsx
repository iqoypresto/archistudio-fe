"use client";

import { useEffect } from "react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { useArchivedReportsQuery } from "@/hooks/report.hooks";
import { useArchiveFilters } from "@/hooks/report-archive.hooks";
import type { ReportTabCounts } from "@/types/api/report.types";
import { ArchivedReportFilters } from "./ArchivedReportFilters";
import { OfficeReportTable } from "./OfficeReportTable";

export function ArchivedReportList({
  onTabCounts,
}: {
  onTabCounts?: (counts: ReportTabCounts) => void;
}) {
  const { filters, patch, reset, setPage, setPageSize } = useArchiveFilters();
  const reports = useArchivedReportsQuery(filters, true, { keepPreviousData: true });

  useEffect(() => {
    if (reports.data?.tabCounts) onTabCounts?.(reports.data.tabCounts);
  }, [onTabCounts, reports.data?.tabCounts]);

  return (
    <div>
      <div className="p-4 sm:px-5">
        <ArchivedReportFilters filters={filters} onChange={patch} onReset={reset} />
      </div>
      <AsyncStateView
        isLoading={reports.isLoading}
        isError={reports.isError}
        error={reports.error}
        data={reports.data}
        isEmpty={(response) => response.data.length === 0}
        onRetry={() => void reports.refetch()}
        emptyTitle="Belum ada laporan harian dalam arsip."
        emptyDescription="Laporan terkirim masuk arsip setelah tanggal laporan lewat. Coba periksa filter yang dipilih."
      >
        {(response) => (
          <OfficeReportTable
            data={response.data}
            meta={response.meta}
            bare
            showArchivedAt
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            isUpdating={reports.isPlaceholderData}
          />
        )}
      </AsyncStateView>
    </div>
  );
}
