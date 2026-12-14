"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { ServerPagination } from "@/shared/components/ui/ServerPagination";
import { SupervisorContentSkeleton } from "../../../../components/SupervisorContentSkeleton";
import { useMyReportWorkItemsQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-report-obligations";
import { ReportObligationCard } from "./ReportObligationCard";

export function SupervisorReportObligationsContent() {
  const [page, setPage] = useState(1);
  const workItemsQuery = useMyReportWorkItemsQuery({ status: "ALL", page, pageSize: 10 });
  const isRefreshing = workItemsQuery.isFetching;

  function refreshList() {
    void workItemsQuery.refetch();
  }

  return (
    <SupervisorPageLayout
      headerContent={<SupervisorPageTitle>Laporan</SupervisorPageTitle>}
      overlap="raised"
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--project-text-secondary)]">Kewajiban dan laporan terlambat</p>
          <Button type="button" variant="outline" onClick={refreshList} disabled={isRefreshing}>
            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin motion-reduce:animate-none" : ""}`} /> Segarkan
          </Button>
        </div>

        <AsyncStateView
          isPlaceholderData={workItemsQuery.isPlaceholderData} isFetching={workItemsQuery.isFetching} isLoading={workItemsQuery.isLoading}
          isError={workItemsQuery.isError}
          error={workItemsQuery.error}
          data={workItemsQuery.data}
          isEmpty={(result) => result.data.length === 0}
          onRetry={() => void workItemsQuery.refetch()}
          loadingFallback={<SupervisorContentSkeleton variant="reports" />}
          emptyTitle="Tidak ada laporan yang perlu ditindaklanjuti"
          emptyDescription="Kewajiban yang belum dikirim dan laporan terlambat akan muncul di sini."
        >
          {(result) => (
            <div className="space-y-3">
              {result.data.map((item) => <ReportObligationCard key={item.id} item={item} />)}
              <ServerPagination meta={result.meta} onPageChange={setPage} isUpdating={workItemsQuery.isPlaceholderData} />
            </div>
          )}
        </AsyncStateView>
      </div>
    </SupervisorPageLayout>
  );
}
