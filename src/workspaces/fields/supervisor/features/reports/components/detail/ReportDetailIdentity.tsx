import { CalendarDays, CheckCircle2, TriangleAlert } from "lucide-react";
import type { DailyReportDetail } from "../../types/report.types";
import { formatSupervisorSubmittedAt } from "../history/supervisor-history-date.utils";

function reportDate(value: string, timezone: string) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: timezone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00+07:00`));
}
function submissionDate(value: string | null, timezone: string) {
  if (!value || Number.isNaN(Date.parse(value))) return "Waktu pengiriman tidak tercatat";
  const date = new Intl.DateTimeFormat("id-ID", { timeZone: timezone, day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
  return `Dikirim ${date}, ${formatSupervisorSubmittedAt(value, timezone).replace(/^Dikirim /, "")}`;
}
export function ReportDetailIdentity({ report }: { report: DailyReportDetail }) {
  const Icon = report.isLate ? TriangleAlert : CheckCircle2;
  return <section className="spv-detail-identity">
    <p className="spv-detail-project">{report.project.name}</p>
    <h2 className="spv-detail-area">{report.area.name}</h2>
    <p className="spv-detail-date"><CalendarDays aria-hidden="true" /><time dateTime={report.reportDate}>{reportDate(report.reportDate, report.project.timezone)}</time></p>
    <div className="spv-detail-submission" data-late={report.isLate}>
      <Icon aria-hidden="true" /><p><strong>{report.isLate ? "Diunggah Terlambat" : "Terkirim"}</strong><span> · {submissionDate(report.submittedAt, report.project.timezone)}</span></p>
    </div>
  </section>;
}
