"use client";

import { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { useSupervisorHomeQuery } from "../hooks/use-supervisor-home";
import { SupervisorPageLayout } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import { Badge } from "@/shared/components/ui/badge";
import { getRoleLabel } from "@/core/auth/role";
import { useAuthStore } from "@/core/auth/auth.store";
import { SupervisorHomeReportList } from "./SupervisorHomeReportList";
import { SupervisorHomeTaskCard } from "./SupervisorHomeTaskCard";
import { SupervisorHomeAssignmentSummary } from "./SupervisorHomeAssignmentSummary";

function getGreeting(date: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(date));
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

function formatIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function HomeHeaderContent() {
  const user = useAuthStore((state) => state.user);
  const name = user?.name?.trim() || getRoleLabel(user?.role);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("id-ID") ?? "")
    .join("");
  const today = new Date();

  return (
    <div className="space-y-1.5 pr-14">
      <div className="flex min-h-12 items-center gap-3">
        <Badge aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 p-0 text-sm font-bold text-white">
          {initials}
        </Badge>
        <div className="min-w-0">
          <p className="text-sm leading-5 text-white/90">{getGreeting(today)},</p>
          <h1 className="truncate text-base font-bold leading-6 tracking-tight">{name}</h1>
        </div>
      </div>
      <p className="text-sm leading-5 text-white/85">{formatIndonesianDate(today)}</p>
    </div>
  );
}

export function SupervisorHomeContent() {
  const homeQuery = useSupervisorHomeQuery();
  const reportsQuery = useMyReportHistoryQuery({
    page: 1,
    pageSize: 3,
    sortBy: "submittedAt",
    sortOrder: "desc",
  });

  return (
    <SupervisorPageLayout headerContent={<HomeHeaderContent />}>
      <div className="space-y-6">
        <AsyncStateView isLoading={homeQuery.isLoading} isError={homeQuery.isError} error={homeQuery.error} data={homeQuery.data}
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
          scopeLabel={home.reportTasks[0] ? `Selama penugasan di ${home.reportTasks[0].areaName}, ${home.reportTasks[0].projectName}` : "Selama penugasan aktif"}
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
          retry={() => void reportsQuery.refetch()}
        />
      </div>
    </SupervisorPageLayout>
  );
}
