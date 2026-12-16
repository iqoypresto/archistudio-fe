import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { useDashboardSummary } from "@/workspaces/office/features/dashboard/hooks/dashboard.hooks";
import { resolveAreaStatusBadgeTone } from "@/workspaces/office/features/dashboard/schemas/dashboard.validation";
import type { AreaDailyStatusType } from "@/workspaces/office/features/dashboard/types/dashboard.types";
import type { ProjectStatus } from "@/workspaces/office/features/projects/types/project.types";

interface PdfExportReadinessPanelProps {
  projectId: string;
  date: string;
  projectStatus?: ProjectStatus;
}

const SHORT_STATUS: Record<AreaDailyStatusType, string> = {
  TERKIRIM: "Terkirim",
  TERLAMBAT: "Terlambat",
  BELUM_LAPOR: "Belum Lapor",
  LIBUR_RUTIN: "Libur Rutin",
  BELUM_DITUGASKAN: "Belum Ditugaskan",
  DI_LUAR_JADWAL: "Di Luar Jadwal",
};

export function PdfExportReadinessPanel({
  projectId,
  date,
  projectStatus,
}: PdfExportReadinessPanelProps) {
  const ready = Boolean(projectId && date);
  const isNonRunningProject = Boolean(projectStatus && projectStatus !== "BERJALAN");
  const { data, isLoading } = useDashboardSummary(
    ready ? { projectId, date } : {},
    { enabled: ready && !isNonRunningProject },
  );

  if (!ready) {
    return (
      <div className="rounded-lg border border-border bg-canvas/60 px-3.5 py-3 text-xs text-text-muted">
        Pilih proyek dan tanggal terlebih dahulu untuk mengecek kelengkapan laporan tiap area.
      </div>
    );
  }

  if (isNonRunningProject) {
    const isCompleted = projectStatus === "SELESAI";
    return (
      <div className="space-y-1.5 rounded-lg border border-border bg-canvas/60 px-3.5 py-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-text-primary">Status Proyek</span>
          <StatusIndicator tone="info" className="text-[11px]">
            {isCompleted ? "Selesai" : "Persiapan"}
          </StatusIndicator>
        </div>
        <p className="text-text-secondary">
          {isCompleted
            ? "Proyek ini sudah berstatus Selesai sehingga tidak lagi tampil pada pemantauan harian aktif. Ekspor PDF historis tetap diproses oleh server sesuai laporan yang tersimpan pada tanggal terpilih."
            : "Proyek ini berstatus Persiapan sehingga belum masuk pemantauan harian aktif. Ekspor PDF historis tetap diproses oleh server apabila terdapat laporan tersimpan pada tanggal terpilih."}
        </p>
      </div>
    );
  }

  if (isLoading && !data) {
    return (
      <div className="rounded-lg border border-border bg-canvas/60 px-3.5 py-3 text-xs text-text-muted">
        Memeriksa kelengkapan laporan area...
      </div>
    );
  }

  const areas = data?.areas ?? [];
  const requiredCount = data?.metrics.requiredToday ?? 0;
  const submittedCount = data?.metrics.reportsSubmittedToday ?? 0;
  const missingCount = data?.metrics.unreportedCount ?? 0;

  return (
    <div className="space-y-2 rounded-lg border border-border bg-canvas/60 p-3 tabular-nums">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-text-primary">Kelengkapan Area</span>
        <span
          className={
            missingCount > 0 ? "text-status-warning-fg" : "text-status-success-fg"
          }
        >
          {submittedCount} / {requiredCount} area terkirim
        </span>
      </div>

      {areas.length === 0 ? (
        <p className="text-xs text-text-muted">Belum ada area aktif terdaftar pada proyek ini.</p>
      ) : (
        <ul className="max-h-32 divide-y divide-border/60 overflow-y-auto text-xs">
          {areas.map((area) => (
            <li key={area.areaId} className="flex items-center justify-between gap-2 py-1.5">
              <span className="truncate text-text-secondary">
                <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
              </span>
              <StatusIndicator
                tone={resolveAreaStatusBadgeTone(area.status)}
                className="shrink-0 text-[11px]"
              >
                {SHORT_STATUS[area.status]}
              </StatusIndicator>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
