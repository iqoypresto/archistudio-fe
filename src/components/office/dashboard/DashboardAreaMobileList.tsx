import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatTimeInTimezone } from "@/lib/utils/office-format";
import { getRoleLabel } from "@/lib/utils/role";
import { resolveAreaStatusBadgeTone } from "@/lib/validation/dashboard.validation";
import type { AreaDailyStatusType, DashboardAreaStatusItem } from "@/types/api/dashboard.types";

export function DashboardAreaMobileCard({
  area,
  statusLabels,
}: {
  area: DashboardAreaStatusItem;
  statusLabels: Record<AreaDailyStatusType, string>;
}) {
  const tone = resolveAreaStatusBadgeTone(area.status);
  const sentTime = formatTimeInTimezone(area.submittedAt, area.projectTimezone);

  return (
    <div className="space-y-2.5 tabular-nums">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-text-primary">
            <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
          </p>
          <p className="mt-0.5 truncate text-xs text-text-secondary">
            {area.projectCode} · {area.projectName}
          </p>
        </div>
        <StatusIndicator tone={tone} className="shrink-0 text-xs">
          {statusLabels[area.status]}
        </StatusIndicator>
      </div>

      <div className="space-y-0.5 text-xs">
        {area.supervisor ? (
          <p className="text-text-secondary">
            <span className="font-medium text-text-primary">{area.supervisor.name}</span> ·{" "}
            {area.supervisor.role
              ? `${getRoleLabel(area.supervisor.role)} · ${area.supervisor.jobTitle}`
              : area.supervisor.jobTitle}
          </p>
        ) : (
          <p className="text-status-warning-fg">Belum di-plot</p>
        )}
        {area.supervisor?.isActive === false && (
          <StatusIndicator tone="danger" className="pt-0.5 text-xs">
            Pengawas nonaktif
          </StatusIndicator>
        )}
        {(sentTime || area.reportNumber) && (
          <p className="text-text-muted">
            {[sentTime, area.reportNumber].filter(Boolean).join(" · ")}
          </p>
        )}
        {area.status === "BELUM_LAPOR" && <p className="text-text-muted">Belum mengirim laporan.</p>}
      </div>

      {area.reportId && (
        <div className="flex items-center gap-2 pt-0.5">
          <Link
            href={`/office/reports/${area.reportId}`}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-input px-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-active"
          >
            Lihat Detail
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
