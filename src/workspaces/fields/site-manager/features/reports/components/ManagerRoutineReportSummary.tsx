import { CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

function formatDisplaySubmittedAt(label?: string | null) {
  if (!label) return null;
  return label.replace(/\s·\s/, ", ");
}

export function ManagerRoutineReportSummary({ report }: { report: SiteManagerReportListItem }) {
  const urgent = report.type === "URGENT";
  const StatusIcon = report.statusTone === "late" ? Clock3 : CheckCircle2;
  const dateText = urgent
    ? (report.periodLabel ?? "Tanggal kejadian tidak tersedia")
    : (report.periodLabel ? `Minggu ${report.periodLabel}` : "Periode tidak tersedia");
  const sentLabel = formatDisplaySubmittedAt(report.submittedAtLabel);

  return (
    <section className="manager-record-card manager-spv-info-card" aria-labelledby="manager-routine-area">
      <div className="manager-spv-info-top">
        <div className="manager-spv-info-heading">
          <h2 id="manager-routine-area">{report.area.name}</h2>
          <Badge className={`manager-record-status ${report.statusTone === "late" ? "manager-record-status-late" : report.statusTone === "on-time" ? "manager-record-status-on-time" : ""}`}>
            <StatusIcon aria-hidden />{report.statusLabel}
          </Badge>
        </div>
        <div className="manager-spv-info-meta manager-routine-info-meta">
          <span>{report.area.project.name}</span>
          <span className="manager-routine-period">
            {urgent && <span className="manager-routine-period-label">Tanggal Kejadian: </span>}
            <time dateTime={(urgent ? report.eventDate : undefined) ?? undefined}>{dateText}</time>
          </span>
        </div>
      </div>

      <div className="manager-spv-info-sender">
        <div className="manager-spv-info-sender-copy">
          <h3><span>Pengirim: </span><strong>{report.author?.name || "Pengirim tidak tersedia"}</strong></h3>
          <p className="manager-spv-sender-meta">
            <span>Site Manager</span>
            {sentLabel ? <time dateTime={report.submittedAt}>Dikirim {sentLabel}</time> : <span>Waktu kirim tidak tersedia</span>}
          </p>
        </div>
      </div>
    </section>
  );
}
