import Link from "next/link";
import { ChevronRight, Clock3, UserRound } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import type { PaginatedReportsResponse } from "../types/sm-supervisor-report.types";
import { formatSupervisorReportDate, formatSupervisorSubmittedAt } from "../lib/sm-supervisor-report-date";

export function ManagerSupervisorCard({ report }: { report: PaginatedReportsResponse["data"][number] }) {
  return <article className="manager-spv-card">
    <div className="manager-spv-card-heading">
      <time dateTime={report.reportDate}>{formatSupervisorReportDate(report.reportDate)}</time>
      <Badge variant="secondary" className={`manager-spv-status ${report.isLate ? "manager-spv-status-late" : ""}`}>
        <span aria-hidden className="manager-spv-status-dot" />{report.isLate ? "Terlambat" : "Tepat Waktu"}
      </Badge>
    </div>
    <div className="manager-spv-card-content">
      <h3>{report.area.name}</h3>
      <div className="manager-spv-project-row">
        <span className="manager-spv-project-name">{report.project.name}</span>
        <span className="manager-spv-sent-time"><Clock3 aria-hidden />{formatSupervisorSubmittedAt(report.submittedAt, report.project.timezone)}</span>
      </div>
      <div className="manager-spv-card-footer">
        <p className="manager-spv-sender"><UserRound aria-hidden /><span>Pengirim: <strong>{report.supervisor.name}</strong></span></p>
        <Link href={`/fields/site-manager/supervisor-reports/${report.id}`} aria-label={`Lihat detail laporan ${report.project.code}, ${report.area.name}, ${report.reportDate}`} className={cn(buttonVariants({ variant: "ghost" }), "manager-spv-detail")}>Detail<ChevronRight aria-hidden /></Link>
      </div>
    </div>
  </article>;
}
