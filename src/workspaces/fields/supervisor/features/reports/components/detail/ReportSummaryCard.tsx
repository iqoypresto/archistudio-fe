import { Cloud, CloudRain, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DailyReportDetail, WeatherType } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { ReportDetailSectionCard } from "./ReportDetailSectionCard";

const WEATHER_LABEL: Record<WeatherType, string> = {
  CERAH: "Cerah",
  BERAWAN: "Berawan",
  HUJAN: "Hujan",
};

const WEATHER_ICON: Record<WeatherType, LucideIcon> = {
  CERAH: Sun,
  BERAWAN: Cloud,
  HUJAN: CloudRain,
};

function SummaryFact({
  label,
  value,
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={`min-w-0 px-3 py-2 ${className ?? ""}`}>
      <dt className="spv-text-label text-[var(--spv-project-text-secondary)]">{label}</dt>
      <dd className="mt-1 flex min-w-0 items-center gap-2 break-words spv-text-body font-bold text-[var(--spv-project-text-heading)]">
        {Icon && <Icon className="size-5 shrink-0 text-[var(--spv-project-illustration-rays)]" aria-hidden="true" />}
        <span className="min-w-0 break-words">{value}</span>
      </dd>
    </div>
  );
}

export function ReportSummaryCard({ report }: { report: DailyReportDetail }) {
  if (report.reportType === "NO_WORK") {
    return (
      <ReportDetailSectionCard title="Ringkasan" contentClassName="spv-no-work-summary">
        <div>
          <p className="spv-text-label text-[var(--spv-project-text-secondary)]">Jenis laporan</p>
          <p className="mt-1 spv-text-body font-bold text-[var(--spv-project-text-heading)]">Hari Tanpa Pekerjaan</p>
        </div>
        <div>
          <p className="spv-text-label text-[var(--spv-project-text-secondary)]">Alasan Hari Tanpa Pekerjaan</p>
          <p className="mt-1 break-words whitespace-pre-wrap spv-text-body text-[var(--spv-project-text-heading)]">
            {report.noWorkReason?.trim() || "Alasan tidak tercatat."}
          </p>
        </div>
      </ReportDetailSectionCard>
    );
  }

  const hasNarrative = Boolean(
    report.progressText?.trim()
      || report.obstaclesText?.trim()
      || report.tomorrowPlanText?.trim()
      || report.noWorkReason?.trim(),
  );
  const WeatherIcon = report.weather ? WEATHER_ICON[report.weather] : undefined;

  return (
    <ReportDetailSectionCard title="Ringkasan" contentClassName="spv-work-summary-content">
      <dl className="spv-work-summary">
        <SummaryFact label="Jenis laporan" value="Ada Pekerjaan" />
        {report.weather && (
          <SummaryFact
            label="Cuaca"
            value={WEATHER_LABEL[report.weather]}
            icon={WeatherIcon}
          />
        )}
        {report.workerCount !== null && (
          <SummaryFact
            label="Pekerja hadir"
            value={`${report.workerCount} orang`}
          />
        )}
      </dl>
      {!hasNarrative && (
        <p className="border-t border-[var(--spv-project-border)] px-3 pt-3 spv-text-body text-[var(--spv-project-text-secondary)]">
          Rincian laporan belum tersedia.
        </p>
      )}
    </ReportDetailSectionCard>
  );
}
