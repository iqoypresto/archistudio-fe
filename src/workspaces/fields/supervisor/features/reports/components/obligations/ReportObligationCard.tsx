import { Button } from "@/shared/components/ui/button";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/cn";
import type { SupervisorReportWorkItem } from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";

function formatReportDate(date: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function ReportObligationCard({
  item,
}: { item: SupervisorReportWorkItem }) {
  const statusPresentation = {
    LATE: { label: "Terlambat", tone: "bg-status-warning-bg text-status-warning-fg" },
    MISSING: { label: "Belum dikirim", tone: "bg-status-danger-bg text-status-danger-fg" },
    READY: { label: "Perlu dibuat", tone: "bg-primary-soft text-primary" },
  }[item.status];
  const actionHref = item.action === "VIEW_REPORT" && item.reportId
    ? `/fields/supervisor/reports/${item.reportId}`
    : `/fields/supervisor/reports/new?${new URLSearchParams({ areaId: item.areaId, date: item.reportDate })}`;

  return (
    <Card className="rounded-2xl border-border bg-surface py-0 shadow-xs">
      <CardContent className="space-y-1.5 p-3">
        <div className="space-y-2">
          <span className={cn(
            "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
            statusPresentation.tone,
          )}>
            {statusPresentation.label}
          </span>
          <p className="break-words rounded-lg bg-[var(--project-canvas)] px-2 py-1.5 text-base font-bold leading-snug text-text-primary">{item.projectName}</p>
        </div>

        <div className="border-t border-border" />

        <div className="space-y-1.5 px-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-sm font-medium text-text-secondary">Area</span>
            <p className="min-w-0 break-words text-sm font-semibold text-text-primary">
              {item.areaCode} · {item.areaName}
            </p>
          </div>

          <div className="flex min-h-9 items-center">
            <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-primary">
              <CalendarDays className="size-4 shrink-0 text-[#c45b19]" />
              <span>{formatReportDate(item.reportDate)}</span>
            </span>
          </div>

          {item.action === "CREATE_REPORT" && !item.canCreate ? (
            <div className="space-y-1">
              <Button disabled className="min-h-11 w-full rounded-lg bg-muted p-2 text-muted-foreground">Buat laporan</Button>
              <p className="text-sm text-text-secondary">Selesaikan laporan sebelumnya terlebih dahulu.</p>
            </div>
          ) : <Link href={actionHref} className={cn(buttonVariants({ variant: "default" }), "min-h-11 w-full justify-center gap-2 rounded-lg bg-[var(--project-action)] px-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-[var(--project-action-hover)]")}>
            <span>{item.action === "VIEW_REPORT" ? "Lihat laporan" : "Buat laporan"}</span>
            <ArrowRight className="size-4" />
          </Link>}
        </div>
      </CardContent>
    </Card>
  );
}
