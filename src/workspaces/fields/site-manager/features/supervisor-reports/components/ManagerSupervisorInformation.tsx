import { CheckCircle2, Clock3, Cloud, CloudRain, Sun, UsersRound } from "lucide-react";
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
  const WeatherIcon = report.weather === "HUJAN" ? CloudRain : report.weather === "BERAWAN" ? Cloud : Sun;

  return (
    <section className="manager-record-card manager-spv-info-card" aria-labelledby="manager-spv-record-area">
      <div className="manager-spv-info-top">
        <div className="manager-spv-info-heading">
          <h2 id="manager-spv-record-area">{report.area.name}</h2>
          <Badge className={`manager-record-status ${report.isLate ? "manager-record-status-late" : "manager-record-status-on-time"}`}>
            <StatusIcon aria-hidden />{report.isLate ? "Terkirim terlambat" : "Tepat waktu"}
          </Badge>
        </div>
        <div className="manager-spv-info-meta">
          <span>{report.project.name}</span>
          <time dateTime={report.reportDate}>{formatIdDate(report.reportDate)}</time>
        </div>
      </div>

      <div className="manager-spv-info-sender">
        <div className="manager-spv-info-sender-copy">
          <h3><span>Pengirim: </span><strong>{report.supervisor.name}</strong></h3>
          <p className="manager-spv-sender-meta">
            <span>{report.supervisor.jobTitle || "Supervisor"}</span>
            {report.submittedAt ? <time dateTime={report.submittedAt}>Dikirim {submittedDate(report)}</time> : <span>Waktu kirim tidak tersedia</span>}
          </p>
        </div>
      </div>

      {(report.weather || report.workerCount !== null) && (
        <dl className="manager-spv-record-conditions">
          {report.weather && (
            <div>
              <dt><WeatherIcon aria-hidden /><span>Cuaca</span></dt>
              <dd>{{ CERAH: "Cerah", BERAWAN: "Berawan", HUJAN: "Hujan" }[report.weather]}</dd>
            </div>
          )}
          {report.workerCount !== null && (
            <div>
              <dt><UsersRound aria-hidden /><span>Pekerja</span></dt>
              <dd>{report.workerCount} Orang</dd>
            </div>
          )}
        </dl>
      )}
    </section>
  );
}
