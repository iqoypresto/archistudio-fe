import Link from "next/link";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { cn } from "@/shared/lib/cn";
import type { DailyReportListItem } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { SupervisorHistoryCard } from "./SupervisorHistoryCard";

function resolveStatusBadge(report: DailyReportListItem) {
  if (report.isLate) {
    return { tone: "warning" as const, label: report.lateLabel ?? "Diunggah terlambat" };
  }
  return { tone: "success" as const, label: "Tepat Waktu" };
}

export function SupervisorReportCard({ report, variant = "default" }: {
  report: DailyReportListItem;
  variant?: "default" | "history";
}) {
  const href = `/fields/supervisor/reports/${report.id}`;

  if (variant === "history") return <SupervisorHistoryCard report={report} />;

  const badge = resolveStatusBadge(report);

  return (
    <Card className="border border-border bg-surface shadow-xs">
      <CardHeader className="space-y-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-block spv-radius-control border border-border/80 bg-surface-input px-2 py-1 tabular-nums spv-text-label font-semibold text-text-primary">
              {report.reportNumber}
            </span>
            <CardTitle className="mt-1 spv-text-body font-bold text-text-primary">
              {report.project.name} — {report.area.name}
            </CardTitle>
          </div>
          <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
        </div>

        <div className="flex flex-wrap items-center gap-3 spv-text-label text-text-secondary">
          <span className="tabular-nums tabular-nums">{report.reportDate}</span>
          <span>• {report.reportType === "WORK" ? "Ada Pekerjaan" : "Tanpa Pekerjaan"}</span>
          <span>• {report.photoCount} foto</span>
        </div>
      </CardHeader>

      <CardContent>
        <Link
          href={href}
          className={cn(
            buttonVariants({
              variant: "default",
            }),
            "spv-touch w-full bg-[var(--project-action)] spv-text-body font-semibold text-white hover:bg-[var(--project-action-hover)]",
          )}
        >
          Lihat Detail Laporan
        </Link>
      </CardContent>
    </Card>
  );
}
