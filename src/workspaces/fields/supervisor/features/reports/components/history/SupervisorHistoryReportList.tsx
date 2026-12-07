import { SupervisorReportCard } from "./SupervisorReportCard";
import type { DailyReportListItem } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { groupSupervisorHistoryReports } from "./supervisor-history-date.utils";

export function SupervisorHistoryReportList({ reports }: {
  reports: DailyReportListItem[];
}) {
  const groups = groupSupervisorHistoryReports(reports);

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <section key={group.key} aria-label={`Laporan ${group.label}`} className="space-y-3">
          <h2 className="rounded-[1rem] bg-[var(--project-illustration-paper)] px-4 py-2 text-base font-bold text-[var(--project-action)]">
            {group.label}
          </h2>
          <div className="space-y-3">
            {group.reports.map((report) => (
              <SupervisorReportCard
                key={report.id}
                report={report}
                variant="history"
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
