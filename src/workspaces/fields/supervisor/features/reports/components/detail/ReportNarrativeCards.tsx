import type { DailyReportDetail } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { ReportDetailSectionCard } from "./ReportDetailSectionCard";
import { CalendarDays, PencilLine, TriangleAlert } from "lucide-react";

const REPORT_TEXT_FIELDS = [
  { key: "progressText", label: "Uraian Pekerjaan", icon: PencilLine },
  { key: "obstaclesText", label: "Hambatan", icon: TriangleAlert },
  { key: "tomorrowPlanText", label: "Rencana Besok", icon: CalendarDays },
] as const;

export function ReportNarrativeCards({ report }: { report: DailyReportDetail }) {
  if (report.reportType !== "WORK") return null;
  return (
    <>
      {REPORT_TEXT_FIELDS.map(({ key, label, icon }) => {
        const value = report[key]?.trim();
        if (!value) return null;

        return (
          <ReportDetailSectionCard key={key} title={label} icon={icon}>
            <p className="break-words whitespace-pre-wrap spv-text-body text-[var(--spv-project-text-heading)]">
              {value}
            </p>
          </ReportDetailSectionCard>
        );
      })}
    </>
  );
}
