import type { DailyReportDetail } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { ReportDetailIdentity } from "./ReportDetailIdentity";
import { ReportDetailSectionCard } from "./ReportDetailSectionCard";
import { ReportNarrativeCards } from "./ReportNarrativeCards";
import { SupervisorReportPhotoGallery } from "./SupervisorReportPhotoGallery";
import { ReportSummaryCard } from "./ReportSummaryCard";

function ReportResponsibleCard({ report }: { report: DailyReportDetail }) {
  const name = report.signedByName || report.supervisor.name;
  const title = report.signedByTitle || report.supervisor.jobTitle;
  if (!name && !title) return null;

  return (
    <ReportDetailSectionCard title="Penanggung Jawab" contentClassName="space-y-0.5 px-3.5 py-2.5">
      {name && <p className="break-words text-sm font-bold leading-5 text-[#1d1c1b]">{name}</p>}
      {title && <p className="break-words text-xs leading-4 text-[#6b605c]">{title}</p>}
    </ReportDetailSectionCard>
  );
}

export function SupervisorReportDetailView({ report }: { report: DailyReportDetail }) {
  return (
    <div className="min-w-0 space-y-3 tabular-nums">
      <ReportDetailIdentity report={report} />
      <ReportSummaryCard report={report} />
      <ReportNarrativeCards report={report} />
      <SupervisorReportPhotoGallery photos={report.photos} timeZone={report.project.timezone} />
      <ReportResponsibleCard report={report} />
    </div>
  );
}
