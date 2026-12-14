"use client";
import { useRouter } from "next/navigation";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { managerAsyncState } from "../../../shell/manager-async-state";
import { ManagerReportRecord } from "./ManagerReportRecord";
import { ManagerRoutineReportDetail } from "./ManagerRoutineReportDetail";
import { useSiteManagerReportDetailQuery } from "../hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/core/api/api-surface";

export function SiteManagerReportDetail({ reportId, surface = "fields/site-manager" }: { reportId: string; surface?: ApiSurface }) {
  const router = useRouter();
  const query = useSiteManagerReportDetailQuery(reportId, surface);
  const report = query.data;
  const onBack = () => router.push("/fields/site-manager/reports?tab=history");
  const state = managerAsyncState({ data: report, isLoading: query.isLoading, isError: query.isError, error: query.error });
  if (report && (!query.isError || (surface !== "office" && state.backgroundError))) return <ManagerAsyncStateView skeleton={surface === "office" ? false : "detail"} isLoading={query.isLoading} isError={query.isError} error={query.error} data={report} isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} onRetry={() => void query.refetch()}>
    {data => <ManagerRoutineReportDetail report={data} surface={surface === "office" ? "office" : "fields/site-manager"} onBack={onBack} />}
  </ManagerAsyncStateView>;
  return <ManagerReportRecord onBack={onBack} backLabel="Kembali ke Riwayat Laporan">
    <ManagerAsyncStateView skeleton={surface === "office" ? false : "detail"} isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={report} onRetry={() => void query.refetch()} emptyTitle="Laporan tidak ditemukan" emptyDescription="Data laporan Site Manager tidak tersedia atau Anda tidak memiliki akses.">
      {() => null}
    </ManagerAsyncStateView>
  </ManagerReportRecord>;
}
