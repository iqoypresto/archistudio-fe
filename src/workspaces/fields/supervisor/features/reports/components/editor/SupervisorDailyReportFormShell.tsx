"use client";

import { useSearchParams } from "next/navigation";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { useMyAreasStatusQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-report-obligations";
import { SupervisorDailyReportEditor } from "./SupervisorDailyReportEditor";

export function SupervisorDailyReportFormShell() {
  const searchParams = useSearchParams();
  const areaId = searchParams.get("areaId") ?? "";
  const reportDate = searchParams.get("date") ?? "";
  const areasQuery = useMyAreasStatusQuery();

  if (!areaId || !reportDate) {
    return (
      <ErrorState
        title="Parameter laporan tidak lengkap"
        description="Pilih area dan tanggal langsung dari halaman Laporan."
      />
    );
  }

  return (
    <AsyncStateView
      loadingFallback={<SupervisorContentSkeleton variant="form" />}
      isPlaceholderData={areasQuery.isPlaceholderData} isFetching={areasQuery.isFetching} isLoading={areasQuery.isLoading}
      isError={areasQuery.isError}
      error={areasQuery.error}
      data={areasQuery.data}
      onRetry={() => void areasQuery.refetch()}
      emptyTitle="Area tidak ditemukan"
    >
      {(areas) => {
        const areaTask = areas.find((a) => a.areaId === areaId);
        if (!areaTask) {
          return (
            <ErrorState
              title="Area tidak ditugaskan"
              description="Anda tidak memiliki penugasan aktif untuk area tersebut."
            />
          );
        }
        if (areaTask.nextAllowedReportDate !== reportDate) {
          return <ErrorState title="Kerjakan laporan tertua terlebih dahulu"
            description={areaTask.nextAllowedReportDate
              ? `Tanggal yang dapat dikerjakan: ${areaTask.nextAllowedReportDate}.`
              : "Tidak ada laporan yang perlu dibuat."} />;
        }
        return (
          <SupervisorDailyReportEditor
            key={`${areaId}:${reportDate}`}
            areaTask={areaTask}
            reportDate={reportDate}
          />
        );
      }}
    </AsyncStateView>
  );
}
