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
        <section key={group.key} aria-label={`Laporan ${group.label}`} className="spv-history-group">
          <h2 className="spv-history-group-title">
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
