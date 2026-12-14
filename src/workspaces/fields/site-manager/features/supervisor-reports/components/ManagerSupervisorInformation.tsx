import { CalendarDays, CheckCircle2, Clock3, Cloud, CloudRain, Sun, UserRound, UsersRound } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { formatIdDate, formatTimeInTimezone } from "@/shared/lib/formatters";
import type { DailyReportDetail } from "../types/sm-supervisor-report.types";

function submittedDate(report: DailyReportDetail) {
  if (!report.submittedAt) return "Tidak tersedia";
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: report.project.timezone }).format(new Date(report.submittedAt));
  return `${day}, ${formatTimeInTimezone(report.submittedAt, report.project.timezone) ?? ""}`;
}
export function ManagerSupervisorInformation({ report }: { report: DailyReportDetail }) {
  const StatusIcon = report.isLate ? Clock3 : CheckCircle2;
  const noWork = report.reportType === "NO_WORK";
  const initials = report.supervisor.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const facts = [
    { label: "Project", value: report.project.name },
    { label: "Area", value: report.area.name },
    { label: "Nomor Laporan", value: report.reportNumber },
  ];
  const WeatherIcon = report.weather === "HUJAN" ? CloudRain : report.weather === "BERAWAN" ? Cloud : Sun;
  return <>
    <section className="manager-record-summary" aria-labelledby="manager-spv-record-area">
      <div className="manager-record-meta"><p>{report.project.code} · {report.area.code} · {noWork ? "Tidak Ada Pekerjaan" : "Laporan Harian"}</p>
        <Badge className={`manager-record-status ${report.isLate ? "manager-record-status-late" : "manager-record-status-on-time"}`}><StatusIcon aria-hidden />{report.isLate ? "Terkirim terlambat" : "Tepat waktu"}</Badge>
      </div>
      <h2 id="manager-spv-record-area">{report.area.name}</h2>
      <div className="manager-record-period"><CalendarDays aria-hidden /><p><time dateTime={report.reportDate}>{formatIdDate(report.reportDate)}</time></p><span>Harian</span></div>
    </section>
    <section className="manager-record-sender manager-sender-card" aria-label="Pengirim dan informasi laporan Supervisor">
      <div className="manager-record-author"><span className="manager-record-avatar" aria-hidden>{initials || <UserRound />}</span><div>
        <h3>{report.supervisor.name}</h3>
        <p className="manager-sender-meta"><span>{report.supervisor.jobTitle || "Supervisor"}</span><span aria-hidden>·</span>
          {report.submittedAt ? <time dateTime={report.submittedAt}>{submittedDate(report)}</time> : <span>Waktu kirim tidak tersedia</span>}
        </p>
      </div></div>
      <dl className="manager-sender-facts">{facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd><span aria-hidden>:</span><span>{fact.value}</span></dd></div>)}</dl>
      {(report.weather || report.workerCount !== null) && <dl className="manager-spv-record-conditions">
        {report.weather && <div><dt><WeatherIcon aria-hidden /><span>Cuaca</span></dt><dd>{{ CERAH: "Cerah", BERAWAN: "Berawan", HUJAN: "Hujan" }[report.weather]}</dd></div>}
        {report.workerCount !== null && <div><dt><UsersRound aria-hidden /><span>Pekerja</span></dt><dd>{report.workerCount} Orang</dd></div>}
      </dl>}
    </section>
  </>;
}
