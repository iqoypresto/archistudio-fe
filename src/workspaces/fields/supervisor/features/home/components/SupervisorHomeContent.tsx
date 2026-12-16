"use client";

import { SUPERVISOR_HOME_REPORT_QUERY } from "@/core/api/query-keys";
import { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { useSupervisorHomeQuery } from "../hooks/use-supervisor-home";
import { SupervisorPageLayout } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import { SupervisorHomeReportList } from "./SupervisorHomeReportList";
import { SupervisorHomeTaskCard } from "./SupervisorHomeTaskCard";
import { SupervisorHomeAssignmentSummary } from "./SupervisorHomeAssignmentSummary";

import { SupervisorHomeHeader } from "./SupervisorHomeHeader";

export function SupervisorHomeContent() {
  const homeQuery = useSupervisorHomeQuery();
  const reportsQuery = useMyReportHistoryQuery(SUPERVISOR_HOME_REPORT_QUERY);

  return (
    <SupervisorPageLayout headerContent={<SupervisorHomeHeader />}>
      <div className="space-y-6">
        <AsyncStateView isPlaceholderData={homeQuery.isPlaceholderData} isFetching={homeQuery.isFetching} isLoading={homeQuery.isLoading} isError={homeQuery.isError} error={homeQuery.error} data={homeQuery.data}
          onRetry={() => void homeQuery.refetch()} loadingFallback={<SupervisorContentSkeleton variant="home-summary" />}>
          {home => <div className="space-y-6">
        <SupervisorHomeTaskCard
          areas={home.reportTasks}
          loading={false}
          failed={false}
          retry={() => void homeQuery.refetch()}
        />
        <SupervisorHomeAssignmentSummary
          counts={{
            onTime: home.assignmentSummary.onTime ?? null,
            late: home.assignmentSummary.late ?? null,
            missing: home.assignmentSummary.missing ?? null,
          }}
          scopeLabel={home.reportTasks.length > 1 ? `${home.reportTasks.length} area tugas aktif` : home.reportTasks[0] ? `${home.reportTasks[0].areaName} / ${home.reportTasks[0].projectName}` : "Belum ada penugasan aktif"}
          loading={false}
          error={false}
          onRetry={() => void homeQuery.refetch()}
        />
          </div>}
        </AsyncStateView>
        <SupervisorHomeReportList
          reports={reportsQuery.data?.data}
          loading={reportsQuery.isLoading}
          failed={reportsQuery.isError}
          error={reportsQuery.error}
          isFetching={reportsQuery.isFetching}
          retry={() => void reportsQuery.refetch()}
        />
      </div>
    </SupervisorPageLayout>
  );
}
