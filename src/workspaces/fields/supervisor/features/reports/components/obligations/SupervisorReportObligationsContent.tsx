"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { ServerPagination } from "@/shared/components/ui/ServerPagination";
import { Skeleton } from "@/shared/components/ui/skeleton";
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
          isLoading={workItemsQuery.isLoading}
          isError={workItemsQuery.isError}
          error={workItemsQuery.error}
          data={workItemsQuery.data}
          isEmpty={(result) => result.data.length === 0}
          onRetry={() => void workItemsQuery.refetch()}
          loadingFallback={<div className="space-y-3" aria-busy="true" aria-label="Memuat daftar laporan"><Skeleton className="h-36 w-full rounded-2xl" /><Skeleton className="h-36 w-full rounded-2xl" /></div>}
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
