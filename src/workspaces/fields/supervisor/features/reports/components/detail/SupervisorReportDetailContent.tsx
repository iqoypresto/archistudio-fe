"use client";

import { ApiError } from "@/core/api/api-error";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { useReportDetailQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { SupervisorReportDetailView } from "./SupervisorReportDetailView";
import { ReportDetailSkeleton } from "./ReportDetailSkeleton";

export function SupervisorReportDetailContent({
  reportId,
}: {
  reportId: string;
  backHref: string;
}) {
  const query = useReportDetailQuery(reportId, "fields/supervisor");
  const isNotFound = query.error instanceof ApiError
    && (query.error.statusCode === 404 || query.error.code === "RESOURCE_NOT_FOUND");

  return (
    <div className="min-w-0 space-y-3">
      <AsyncStateView
        isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading}
        isError={query.isError && !isNotFound}
        error={query.error}
        data={isNotFound ? undefined : query.data}
        onRetry={() => void query.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan ini tidak tersedia atau sudah tidak dapat diakses."
        loadingFallback={<ReportDetailSkeleton />}
      >
        {(report) => <SupervisorReportDetailView report={report} />}
      </AsyncStateView>
    </div>
  );
}
