"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { SupervisorPagination } from "@/workspaces/fields/supervisor/components/SupervisorPagination";
import { SupervisorContentSkeleton } from "../../../../components/SupervisorContentSkeleton";
import { useExpenseContextQuery } from "@/workspaces/fields/supervisor/features/finance/hooks/expense.hooks";
import { useMyReportWorkItemsQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-report-obligations";
import { ReportObligationCard } from "./ReportObligationCard";

export function SupervisorReportObligationsContent() {
  const [page, setPage] = useState(1);
  const workItemsQuery = useMyReportWorkItemsQuery({ status: "ALL", page, pageSize: 10 });
  const contextQuery = useExpenseContextQuery();
  const preparingProject = contextQuery.data && !contextQuery.data.active ? contextQuery.data.preparing?.project : null;
  const isRefreshing = workItemsQuery.isFetching;

  function refreshList() {
    void workItemsQuery.refetch();
  }

  return (
    <SupervisorPageLayout
      headerContent={<SupervisorPageTitle>Laporan Harian</SupervisorPageTitle>}
      overlap="raised"
    >
      <div className="space-y-5">
        <div className="spv-obligation-toolbar">
          <h2>Perlu Diselesaikan <span data-pending-count aria-label="Jumlah laporan perlu diselesaikan" aria-busy={isRefreshing}>
            {workItemsQuery.isError ? "—" : workItemsQuery.data?.meta.totalItems ?? "…"}
          </span></h2>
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
          emptyTitle={preparingProject ? "Proyek masih berstatus Persiapan" : "Tidak ada laporan yang perlu ditindaklanjuti"}
          emptyDescription={preparingProject
            ? `Proyek ${preparingProject.name} masih berstatus Persiapan. Laporan harian dan pengeluaran dibuka setelah Owner mengubah status menjadi Berjalan.`
            : "Semua kewajiban telah dipenuhi. Laporan terkirim tersedia di Riwayat."}
        >
          {(result) => (
            <div className="space-y-3">
              {result.data.map((item) => <ReportObligationCard key={item.id} item={item} />)}
              <SupervisorPagination meta={result.meta} onPageChange={setPage} isUpdating={workItemsQuery.isPlaceholderData} />
            </div>
          )}
        </AsyncStateView>
      </div>
    </SupervisorPageLayout>
  );
}
