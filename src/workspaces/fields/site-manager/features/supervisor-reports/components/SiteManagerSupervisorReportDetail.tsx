"use client";
import { formatIdDate } from "@/shared/lib/formatters";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { ManagerReportRecord } from "../../reports/components/ManagerReportRecord";
import { ManagerReportPdfButton } from "../../reports/components/ManagerReportPdfButton";
import { ManagerReportPhotoSection } from "../../reports/components/ManagerReportPhotoSection";
import { useReportDetailQuery } from "../hooks/sm-supervisor-report.hooks";
import { ManagerSupervisorInformation } from "./ManagerSupervisorInformation";
import { ManagerSupervisorNarrative } from "./ManagerSupervisorNarrative";
export function SiteManagerSupervisorReportDetail({ reportId, backHref }: { reportId: string; backHref: string }) {
  const query = useReportDetailQuery(reportId, "fields/site-manager");
  return <ManagerReportRecord backHref={backHref} backLabel="Kembali ke Laporan Supervisor" action={query.data && !query.isError
    ? <ManagerReportPdfButton reportId={reportId} kind="supervisor" reportLabel={`${query.data.reportType === "NO_WORK" ? "Laporan Tidak Ada Pekerjaan" : "Laporan Harian Supervisor"}: ${query.data.area.name}`} /> : undefined}>
    <ManagerAsyncStateView skeleton="detail" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()} emptyTitle="Laporan tidak ditemukan" emptyDescription="Laporan tidak tersedia atau Anda tidak memiliki akses pada area ini.">
      {report => <><ManagerSupervisorInformation report={report} /><ManagerSupervisorNarrative report={report} /><ManagerReportPhotoSection photos={report.photos ?? []} viewerSubtitle={`${report.supervisor.name} · ${formatIdDate(report.reportDate)}`} /></>}
    </ManagerAsyncStateView>
  </ManagerReportRecord>;
}
