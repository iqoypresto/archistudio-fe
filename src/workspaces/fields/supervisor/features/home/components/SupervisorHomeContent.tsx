"use client";

import { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { useSupervisorHomeQuery } from "../hooks/use-supervisor-home";
import { SupervisorPageLayout } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { Badge } from "@/shared/components/ui/badge";
import { getRoleLabel } from "@/core/auth/role";
import { useAuthStore } from "@/core/auth/auth.store";
import { SupervisorHomeReportList } from "./SupervisorHomeReportList";
import { SupervisorHomeTaskCard } from "./SupervisorHomeTaskCard";
import { SupervisorHomeWeeklyAnalysis } from "./SupervisorHomeWeeklyAnalysis";

function formatWeekRange(start?: string, end?: string): string {
  if (!start || !end) return "Memuat periode...";
  const format = (date: string) => new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
  return `${format(start)} – ${format(end)}`;
}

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
        <SupervisorHomeTaskCard
          areas={homeQuery.data?.reportTasks}
          loading={homeQuery.isLoading}
          failed={homeQuery.isError}
          retry={() => void homeQuery.refetch()}
        />
        <SupervisorHomeWeeklyAnalysis
          counts={{
            completed: homeQuery.isError ? null : homeQuery.data?.weeklySummary.completed ?? null,
            late: homeQuery.isError ? null : homeQuery.data?.weeklySummary.late ?? null,
            overdue: homeQuery.isError ? null : homeQuery.data?.weeklySummary.overdue ?? null,
          }}
          weekLabel={formatWeekRange(homeQuery.data?.weeklySummary.weekStart, homeQuery.data?.weeklySummary.weekEnd)}
          loading={homeQuery.isLoading}
          error={homeQuery.isError}
          onRetry={() => void homeQuery.refetch()}
        />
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
