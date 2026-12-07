import type {
  DashboardAreaStatusItem,
  DashboardKpiMetrics,
  DashboardSystemOverview,
} from "@/workspaces/office/features/dashboard/types/dashboard.types";

interface DashboardKpiCardsProps {
  metrics: DashboardKpiMetrics;
  areas: DashboardAreaStatusItem[];
  systemOverview?: DashboardSystemOverview;
}

export function DashboardKpiCards({
  metrics,
  areas,
  systemOverview,
}: DashboardKpiCardsProps) {
  const onTimeCount = areas.filter((a) => a.status === "TERKIRIM").length;
  const lateCount = areas.filter((a) => a.status === "TERLAMBAT").length;
  const unreportedCount = areas.filter((a) => a.status === "BELUM_LAPOR").length;
  const holidayCount = areas.filter((a) => a.status === "LIBUR_RUTIN").length;
  const nonRequiredCount = areas.filter(
    (a) =>
      a.status === "LIBUR_RUTIN" ||
      a.status === "BELUM_DITUGASKAN" ||
      a.status === "DI_LUAR_JADWAL",
  ).length;
  const unassignedCount = areas.filter((a) => a.status === "BELUM_DITUGASKAN").length;
  const requiredToday = Math.max(metrics.activeAreas - nonRequiredCount, 0);
  const progressPct =
    requiredToday > 0
      ? Math.min(Math.round((metrics.reportsSubmittedToday / requiredToday) * 100), 100)
      : 0;
  const hasLate = metrics.lateReports > 0;
  const archivedTotal = systemOverview
    ? systemOverview.projects.completed + systemOverview.projects.archivedManual
    : 0;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-3.5 tabular-nums">
      <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4">
        <p className="text-xs text-text-secondary">Proyek Berjalan</p>
        <p className="mt-2 text-2xl leading-none font-semibold tracking-tight text-text-primary sm:mt-2.5 sm:text-[28px]">
          {metrics.totalProjects}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-text-muted sm:text-xs">
          {metrics.activeAreas} area terpantau
          {systemOverview
            ? ` · ${systemOverview.projects.preparing} persiapan · ${archivedTotal} arsip`
            : ""}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-text-secondary">Laporan Masuk</p>
          <span className="text-xs font-medium text-text-secondary">{progressPct}%</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5 sm:mt-2.5">
          <span className="text-2xl leading-none font-semibold tracking-tight text-text-primary sm:text-[28px]">
            {metrics.reportsSubmittedToday}
          </span>
          <span className="text-xs text-text-muted sm:text-sm">/ {requiredToday}</span>
        </div>
        <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-text-primary/55 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-text-muted">
          {onTimeCount} tepat waktu · {lateCount} terlambat
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4">
        <p className="text-xs text-text-secondary">Belum Lapor</p>
        <p className="mt-2 text-2xl leading-none font-semibold tracking-tight text-text-primary sm:mt-2.5 sm:text-[28px]">
          {unreportedCount}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-text-muted sm:text-xs">
          {unassignedCount > 0 ? `${unassignedCount} belum di-plot · ` : ""}
          {holidayCount > 0 ? `${holidayCount} libur rutin · ` : ""}Batas pelaporan 17:00 WIB
        </p>
      </div>

      <div
        className={`rounded-xl border bg-surface p-3.5 sm:p-4 ${hasLate ? "border-status-warning-fg/30" : "border-border"}`}
      >
        <div className="flex items-center justify-between gap-1">
          <p className="text-xs text-text-secondary">Laporan Terlambat Hari Ini</p>
        </div>
        <p
          className={`mt-2 text-2xl leading-none font-semibold tracking-tight sm:mt-2.5 sm:text-[28px] ${hasLate ? "text-status-warning-fg" : "text-text-primary"}`}
        >
          {metrics.lateReports}
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-text-muted sm:text-xs">
          {hasLate ? "Terlambat tetap dapat dikirim" : "Tidak ada laporan terlambat"}
        </p>
      </div>
    </div>
  );
}
