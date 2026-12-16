import type { DailyReportDetail } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { ReportDetailIdentity } from "./ReportDetailIdentity";
import { ReportDetailSectionCard } from "./ReportDetailSectionCard";
import { ReportNarrativeCards } from "./ReportNarrativeCards";
import { SupervisorReportPhotoGallery } from "./SupervisorReportPhotoGallery";
import { ReportSummaryCard } from "./ReportSummaryCard";
import { CircleUserRound, UserRound } from "lucide-react";

function ReportResponsibleCard({ report }: { report: DailyReportDetail }) {
  const name = report.signedByName || report.supervisor.name;
  const title = report.signedByTitle || report.supervisor.jobTitle;
  if (!name && !title) return null;

  return (
    <ReportDetailSectionCard title="Penanggung Jawab" icon={UserRound} contentClassName="spv-detail-responsible">
      <span className="spv-detail-signer-avatar" aria-hidden="true">{name ? name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toLocaleUpperCase("id-ID") : <CircleUserRound />}</span>
      <div>{name && <p className="spv-detail-signer-name">{name}</p>}
      {title && <p className="spv-text-body text-text-secondary">{title}</p>}</div>
    </ReportDetailSectionCard>
  );
}

export function SupervisorReportDetailView({ report }: { report: DailyReportDetail }) {
  return (
    <div className="spv-report-detail min-w-0 tabular-nums">
      <ReportDetailIdentity report={report} />
      <ReportSummaryCard report={report} />
      <ReportNarrativeCards report={report} />
      <SupervisorReportPhotoGallery photos={report.photos} timeZone={report.project.timezone} />
      <ReportResponsibleCard report={report} />
    </div>
  );
}
