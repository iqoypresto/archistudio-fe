import Link from "next/link";
import { Check, ChevronRight, Clock3, MapPin } from "lucide-react";
import type { DailyReportListItem } from "../../types/report.types";
import { formatSupervisorHistoryDate, formatSupervisorSubmittedAt } from "./supervisor-history-date.utils";

export function SupervisorHistoryCard({ report }: { report: DailyReportListItem }) {
  return <article className="spv-history-card" data-history-report={report.id}>
    <div className="spv-history-card-heading">
      <time dateTime={report.reportDate}>{formatSupervisorHistoryDate(report.reportDate)}</time>
      <span className="spv-history-sent"><Check aria-hidden="true" />Terkirim</span>
    </div>
    <div className="spv-history-card-content">
      <h3>{report.project.name}</h3>
      <div className="spv-history-card-body">
        <div className="spv-history-card-facts">
          <p><MapPin aria-hidden="true" /><span>{report.area.code} · {report.area.name}</span></p>
          <p><Clock3 aria-hidden="true" /><span>{formatSupervisorSubmittedAt(report.submittedAt, report.project.timezone)}</span></p>
        </div>
        <Link href={`/fields/supervisor/reports/${report.id}`} aria-label={`Lihat detail laporan ${report.reportNumber}`}
          className="spv-history-detail spv-touch">Detail <ChevronRight aria-hidden="true" /></Link>
      </div>
    </div>
  </article>;
}
