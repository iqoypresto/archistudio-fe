import { CalendarDays, CheckCircle2, Clock3, UserRound } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

export function ManagerRoutineReportSummary({ report }: { report: SiteManagerReportListItem }) {
  const urgent = report.type === "URGENT";
  const StatusIcon = report.statusTone === "late" ? Clock3 : CheckCircle2;
  const initials = report.author?.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return <>
    <section className="manager-record-summary" aria-labelledby="manager-routine-area">
      <div className="manager-record-meta">
        <p>{report.area.project.code} · {report.area.code} · {report.typeLabel}</p>
        <Badge className={`manager-record-status ${report.statusTone === "late" ? "manager-record-status-late" : report.statusTone === "on-time" ? "manager-record-status-on-time" : ""}`}><StatusIcon aria-hidden />{report.statusLabel}</Badge>
      </div>
      <h2 id="manager-routine-area">{report.area.name}</h2>
      {urgent ? <div className="manager-record-period manager-record-event">
        <CalendarDays aria-hidden /><p>Tanggal Kejadian</p><span>Mendesak</span>
        <time dateTime={report.eventDate ?? undefined}>{report.periodLabel ?? "Tanggal kejadian tidak tersedia"}</time>
      </div> : <div className="manager-record-period"><CalendarDays aria-hidden /><p>{report.periodLabel ? `Minggu ${report.periodLabel}` : "Periode tidak tersedia"}</p><span>Rutin</span></div>}
    </section>
    <section className="manager-record-sender manager-sender-card" aria-label="Pengirim dan informasi laporan Site Manager">
      <div className="manager-record-author"><span className="manager-record-avatar" aria-hidden>{initials || <UserRound />}</span><div>
        <h3>{report.author?.name || "Pengirim tidak tersedia"}</h3>
        <p className="manager-sender-meta"><span>Site Manager</span><span aria-hidden>·</span><time dateTime={report.submittedAt}>{report.submittedAtLabel}</time></p>
      </div></div>
      <dl className="manager-sender-facts">
        <div><dt>Project</dt><dd><span aria-hidden>:</span><span>{report.area.project.name}</span></dd></div>
        <div><dt>Area</dt><dd><span aria-hidden>:</span><span>{report.area.name}</span></dd></div>
      </dl>
    </section>
  </>;
}
