import Link from "next/link";
import { ArrowRight, CalendarDays, LockKeyhole, MapPin, TriangleAlert } from "lucide-react";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/cn";
import type { SupervisorReportWorkItem } from "../../types/report-obligation.types";

export function pendingReportDate(value: string, short = false) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: short ? "short" : "long",
    ...(short ? {} : { weekday: "long", year: "numeric" }) }).format(new Date(`${value}T12:00:00+07:00`));
}

export function ReportObligationCard({ item }: { item: SupervisorReportWorkItem }) {
  const locked = !item.canCreate;
  const Icon = locked ? LockKeyhole : TriangleAlert;
  const prerequisite = item.requiredReportDate ? `laporan ${pendingReportDate(item.requiredReportDate, true)}` : "laporan sebelumnya";
  return <Card className={cn("spv-obligation-card", locked && "spv-obligation-locked")} data-obligation-date={item.reportDate}>
    <CardContent>
      <div className="spv-obligation-badge" role="status"><Icon aria-hidden="true" />
        <span>{locked ? "Antrean Berikutnya · Terkunci" : "Perlu Segera Dibuat"}</span>
      </div>
      <h2 className="spv-obligation-project">{item.projectName}</h2>
      <div className="spv-obligation-facts">
        <p><MapPin aria-hidden="true" /><span>Area: {item.areaCode} · {item.areaName}</span></p>
        <p><CalendarDays aria-hidden="true" /><span>{locked ? "Jadwal" : "Batas Waktu"}: <time dateTime={item.reportDate}>{pendingReportDate(item.reportDate)}</time></span></p>
      </div>
      {locked ? <div className="spv-obligation-lock-note"><LockKeyhole aria-hidden="true" /><span>Selesaikan {prerequisite} terlebih dahulu</span></div>
        : <Link href={`/fields/supervisor/reports/new?${new URLSearchParams({ areaId: item.areaId, date: item.reportDate })}`}
          className={cn(buttonVariants(), "spv-obligation-create spv-touch")}>
          Buat Laporan <ArrowRight aria-hidden="true" />
        </Link>}
    </CardContent>
  </Card>;
}
