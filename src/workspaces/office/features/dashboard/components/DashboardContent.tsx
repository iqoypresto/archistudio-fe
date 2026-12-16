"use client";

import { useOwnerMaintenance } from "../hooks/use-owner-maintenance";
import { useState } from "react";
import { DashboardAreaTable } from "@/workspaces/office/features/dashboard/components/DashboardAreaTable";
import { DashboardFilterBar } from "@/workspaces/office/features/dashboard/components/DashboardFilterBar";
import { DashboardInfoDialog } from "@/workspaces/office/features/dashboard/components/DashboardInfoDialog";
import { DashboardKpiCards } from "@/workspaces/office/features/dashboard/components/DashboardKpiCards";
import {
  DashboardAreaToolbar, DashboardSupervisorToolbar, type DisciplineTier,
} from "@/workspaces/office/features/dashboard/components/DashboardPanelToolbars";
import { DashboardSystemOverviewPanel } from "@/workspaces/office/features/dashboard/components/DashboardSystemOverviewPanel";
import {
  countDashboardSystemAlerts, DashboardSystemStatusBanner,
} from "@/workspaces/office/features/dashboard/components/DashboardSystemStatusBanner";
import { PdfExportDialog } from "@/workspaces/office/features/dashboard/components/PdfExportDialog";
import { SupervisorLatenessTable } from "@/workspaces/office/features/dashboard/components/SupervisorLatenessTable";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { CachedAsyncStateView } from "@/shared/components/ui/CachedAsyncStateView";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { UnderlineTabsBar } from "@/shared/components/ui/UnderlineTabsNav";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useDashboardSummary, useSupervisorLateness } from "@/workspaces/office/features/dashboard/hooks/dashboard.hooks";
import { getTodayInJakarta } from "@/shared/lib/formatters";
import type { DashboardStatusFilter } from "@/workspaces/office/features/dashboard/types/dashboard.types";

type DashboardTab = "areas" | "supervisors" | "system";

export function DashboardContent() {
  const [projectId, setProjectId] = useState("");
  const [targetDate, setTargetDate] = useState(getTodayInJakarta);
  const [statusFilter, setStatusFilter] = useState<DashboardStatusFilter>("ALL");
  const [areaSearch, setAreaSearch] = useState("");
  const [activeTab, setActiveTab] = useState<DashboardTab>("areas");
  const [tierFilter, setTierFilter] = useState<DisciplineTier>("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isPdfExportOpen, setIsPdfExportOpen] = useState(false);

  const debouncedAreaSearch = useDebouncedValue(areaSearch, 300);

  const summaryQuery = useDashboardSummary({
    projectId: projectId || undefined,
    date: targetDate || undefined,
    statusFilter,
    search: debouncedAreaSearch.trim() || undefined,
  });
  const latenessQuery = useSupervisorLateness(
    { tier: tierFilter, projectId: projectId || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
    { enabled: activeTab === "supervisors" },
  );

  useOwnerMaintenance(Boolean(summaryQuery.data));
  const filteredAreas = summaryQuery.data?.areas ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard Monitoring"
        titleSuffix={<DashboardInfoDialog />}
        action={
          <DashboardFilterBar
            projectId={projectId}
            onProjectChange={setProjectId}
            targetDate={targetDate}
            onTargetDateChange={setTargetDate}
            onOpenExportDialog={() => setIsPdfExportOpen(true)}
          />
        }
      />

      <AsyncStateView
        data={summaryQuery.data}
        isLoading={summaryQuery.isLoading && !summaryQuery.data}
        isError={summaryQuery.isError && !summaryQuery.data}
        error={summaryQuery.error as Error | null}
        onRetry={() => summaryQuery.refetch()}
      >
        {(summary) => {
          const overview = summary.systemOverview;
          const systemAlertCount = countDashboardSystemAlerts(overview);

          return (
            <div className="space-y-5">
              {(summaryQuery.isFetching || summaryQuery.isError) && (
                <p role="status" aria-live="polite" className="text-xs text-text-muted">
                  {summaryQuery.isFetching
                    ? "Memperbarui ringkasan pemantauan..."
                    : "Ringkasan belum berhasil diperbarui. Data sebelumnya tetap ditampilkan."}
                </p>
              )}

              <DashboardKpiCards
                metrics={summary.metrics}
                areas={summary.areas}
                systemOverview={overview}
              />

              {overview && (
                <DashboardSystemStatusBanner
                  overview={overview}
                  alertCount={systemAlertCount}
                  onOpenSystemTab={() => setActiveTab("system")}
                />
              )}

              <section className="overflow-hidden rounded-xl border border-border bg-surface">
                <UnderlineTabsBar
                  ariaLabel="Tab pemantauan"
                  activeValue={activeTab}
                  onChange={setActiveTab}
                  items={[
                    { value: "areas", label: "Status Area & Pelaporan", count: summary.areas.length },
                    { value: "supervisors", label: "Kedisiplinan Pengawas", count: latenessQuery.data?.data.length },
                    ...(overview
                      ? [{ value: "system" as const, label: "Ringkasan Sistem", count: systemAlertCount > 0 ? systemAlertCount : undefined }]
                      : []),
                  ]}
                />

                {activeTab === "areas" ? (
                  <div>
                    <DashboardAreaToolbar
                      search={areaSearch}
                      onSearchChange={setAreaSearch}
                      statusFilter={statusFilter}
                      onStatusFilterChange={setStatusFilter}
                    />
                    <DashboardAreaTable
                      areas={filteredAreas}
                    />
                  </div>
                ) : activeTab === "supervisors" ? (
                  <div>
                    <DashboardSupervisorToolbar
                      dateFrom={dateFrom}
                      dateTo={dateTo}
                      onDateFromChange={setDateFrom}
                      onDateToChange={setDateTo}
                      tierFilter={tierFilter}
                      onTierFilterChange={setTierFilter}
                    />
                    <CachedAsyncStateView
                      data={latenessQuery.data}
                      isLoading={latenessQuery.isLoading}
                      isFetching={latenessQuery.isFetching}
                      isPlaceholderData={latenessQuery.isPlaceholderData}
                      isError={latenessQuery.isError}
                      error={latenessQuery.error as Error | null}
                      onRetry={() => latenessQuery.refetch()}
                      noticeClassName="border-t border-border bg-surface-active/60 px-4 py-2 text-xs text-text-secondary sm:px-5"
                    >
                      {(lateness) => (
                        <SupervisorLatenessTable items={lateness.data} summary={lateness.summary} />
                      )}
                    </CachedAsyncStateView>
                  </div>
                ) : overview ? (
                  <DashboardSystemOverviewPanel overview={overview} />
                ) : null}
              </section>
            </div>
          );
        }}
      </AsyncStateView>

      {isPdfExportOpen && (
        <PdfExportDialog
          isOpen
          defaultProjectId={projectId}
          defaultDate={targetDate || summaryQuery.data?.targetDate || getTodayInJakarta()}
          onClose={() => setIsPdfExportOpen(false)}
        />
      )}
    </div>
  );
}
