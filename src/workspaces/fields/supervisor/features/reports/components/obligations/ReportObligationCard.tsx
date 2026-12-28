import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/cn";
import type { SupervisorReportWorkItem } from "../../types/report-obligation.types";

export function pendingReportDate(value: string, short = false) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short",
    ...(short ? {} : { weekday: "long", year: "numeric" }) }).format(new Date(`${value}T12:00:00+07:00`));
}

export function ReportObligationCard({ item }: { item: SupervisorReportWorkItem }) {
  const locked = !item.canCreate;
  const prerequisite = item.requiredReportDate ? `laporan ${pendingReportDate(item.requiredReportDate, true)}` : "laporan sebelumnya";
  return <Card className={cn("spv-obligation-card", locked && "spv-obligation-locked")} data-obligation-date={item.reportDate}>
    <CardContent>
      <div className="spv-obligation-head">
        <div className="spv-obligation-title-group">
          <h3 className="spv-obligation-date"><time dateTime={item.reportDate}>{pendingReportDate(item.reportDate)}</time></h3>
          <p className="spv-obligation-meta">{item.projectName} · {item.areaName}</p>
        </div>
        <span className="spv-obligation-badge" role="status">
          {locked ? <LockKeyhole aria-hidden="true" /> : <span className="spv-obligation-dot" aria-hidden="true" />}
          <span>{locked ? "Terkunci" : "Perlu Dibuat"}</span>
        </span>
      </div>
      {locked ? <p className="spv-obligation-lock-note"><LockKeyhole aria-hidden="true" /><span>Selesaikan {prerequisite} dulu</span></p>
        : <Link href={`/fields/supervisor/reports/new?${new URLSearchParams({ areaId: item.areaId, date: item.reportDate })}`}
          className={cn(buttonVariants(), "spv-obligation-create spv-touch")}>
          Buat Laporan <ArrowRight aria-hidden="true" />
        </Link>}
    </CardContent>
  </Card>;
}
