import { CalendarDays, CheckCircle2, Clock3, UserRound } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { managerWeekRange } from "../lib/manager-obligation-display";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

function submittedDate(value: string) {
  return `${new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short",
  }).format(new Date(value))} WIB`;
}

export function ManagerRoutineReportSummary({ report }: { report: SiteManagerReportListItem }) {
  const urgent = report.type === "URGENT";
  const late = !urgent && report.late === true;
  const onTime = !urgent && report.late === false;
  const status = late ? "Terkirim terlambat" : onTime ? "Tepat waktu" : "Terkirim";
  const StatusIcon = late ? Clock3 : CheckCircle2;
  const initials = report.author?.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return <>
    <section className="manager-record-summary" aria-labelledby="manager-routine-area">
      <div className="manager-record-meta">
        <p>{report.area.project.code} · {report.area.code} · {urgent ? "Laporan Mendesak" : "Laporan Rutin"}</p>
        <Badge className={`manager-record-status ${late ? "manager-record-status-late" : onTime ? "manager-record-status-on-time" : ""}`}><StatusIcon aria-hidden />{status}</Badge>
      </div>
      <h2 id="manager-routine-area">{report.area.name}</h2>
      {urgent ? <div className="manager-record-period manager-record-event">
        <CalendarDays aria-hidden /><p>Tanggal Kejadian</p><span>Mendesak</span>
        <time dateTime={report.eventDate ?? undefined}>{report.eventDate
          ? new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long" }).format(new Date(report.eventDate))
          : "Tanggal kejadian tidak tersedia"}</time>
      </div> : <div className="manager-record-period"><CalendarDays aria-hidden /><p>{report.routineWeekStart ? `Minggu ${managerWeekRange(report.routineWeekStart)}` : "Periode tidak tersedia"}</p><span>Rutin</span></div>}
    </section>
    <section className="manager-record-sender manager-sender-card" aria-label="Pengirim dan informasi laporan Site Manager">
      <div className="manager-record-author"><span className="manager-record-avatar" aria-hidden>{initials || <UserRound />}</span><div>
        <h3>{report.author?.name || "Pengirim tidak tersedia"}</h3>
        <p className="manager-sender-meta"><span>Site Manager</span><span aria-hidden>·</span><time dateTime={report.submittedAt}>{submittedDate(report.submittedAt)}</time></p>
      </div></div>
      <dl className="manager-sender-facts">
        <div><dt>Project</dt><dd><span aria-hidden>:</span><span>{report.area.project.name}</span></dd></div>
        <div><dt>Area</dt><dd><span aria-hidden>:</span><span>{report.area.name}</span></dd></div>
      </dl>
    </section>
  </>;
}
