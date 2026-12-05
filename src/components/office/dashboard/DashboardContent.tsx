"use client";

import { useMemo, useState } from "react";
import { DashboardAreaTable } from "@/components/office/dashboard/DashboardAreaTable";
import { DashboardFilterBar } from "@/components/office/dashboard/DashboardFilterBar";
import { DashboardInfoDialog } from "@/components/office/dashboard/DashboardInfoDialog";
import { DashboardKpiCards } from "@/components/office/dashboard/DashboardKpiCards";
import {
  DashboardAreaToolbar,
  DashboardSupervisorToolbar,
  filterDashboardAreas,
  filterDashboardSupervisors,
  type DashboardAreaFilter,
  type DisciplineTier,
} from "@/components/office/dashboard/DashboardPanelToolbars";
import { DashboardSystemOverviewPanel } from "@/components/office/dashboard/DashboardSystemOverviewPanel";
import {
  countDashboardSystemAlerts,
  DashboardSystemStatusBanner,
} from "@/components/office/dashboard/DashboardSystemStatusBanner";
import { PdfExportDialog } from "@/components/office/dashboard/PdfExportDialog";
import { SupervisorLatenessTable } from "@/components/office/dashboard/SupervisorLatenessTable";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { PageHeader } from "@/components/ui/PageHeader";
import { UnderlineTabsBar } from "@/components/ui/UnderlineTabsNav";
import { useDashboardSummary, useSupervisorLateness } from "@/hooks/dashboard.hooks";
import { getTodayInJakarta } from "@/lib/utils/office-format";

type DashboardTab = "areas" | "supervisors" | "system";

export function DashboardContent() {
  const [projectId, setProjectId] = useState("");
  const [targetDate, setTargetDate] = useState(getTodayInJakarta);
  const [statusFilter, setStatusFilter] = useState<DashboardAreaFilter>("ALL");
  const [areaSearch, setAreaSearch] = useState("");
  const [activeTab, setActiveTab] = useState<DashboardTab>("areas");
  const [supervisorSearch, setSupervisorSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<DisciplineTier>("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isPdfExportOpen, setIsPdfExportOpen] = useState(false);

  const summaryQuery = useDashboardSummary({
    projectId: projectId || undefined,
    date: targetDate || undefined,
  });
  const latenessQuery = useSupervisorLateness(
    { projectId: projectId || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
    { enabled: activeTab === "supervisors" },
  );

  const filteredAreas = useMemo(
    () => filterDashboardAreas(summaryQuery.data?.areas ?? [], statusFilter, areaSearch),
    [summaryQuery.data?.areas, statusFilter, areaSearch],
  );
  const filteredSupervisors = useMemo(
    () => filterDashboardSupervisors(latenessQuery.data ?? [], tierFilter, supervisorSearch),
    [latenessQuery.data, tierFilter, supervisorSearch],
  );

  const hasAreaFilters = Boolean(areaSearch.trim() || statusFilter !== "ALL");
  const hasSupervisorFilters = Boolean(supervisorSearch.trim() || dateFrom || dateTo || tierFilter !== "ALL");
  const resetAreaFilters = () => { setAreaSearch(""); setStatusFilter("ALL"); };
  const resetSupervisorFilters = () => { setSupervisorSearch(""); setDateFrom(""); setDateTo(""); setTierFilter("ALL"); };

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
                    ? "Memperbarui ringkasan pemantauan…"
                    : "Ringkasan belum berhasil diperbarui. Data sebelumnya tetap ditampilkan."}
                </p>
              )}

              <DashboardKpiCards metrics={summary.metrics} areas={summary.areas} systemOverview={overview} />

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
                    { value: "supervisors", label: "Kedisiplinan Pengawas", count: latenessQuery.data?.length },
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
                      onReset={resetAreaFilters}
                    />
                    <DashboardAreaTable
                      areas={filteredAreas}
                      hasFilters={hasAreaFilters}
                      onResetFilters={resetAreaFilters}
                    />
                  </div>
                ) : activeTab === "supervisors" ? (
                  <div>
                    <DashboardSupervisorToolbar
                      search={supervisorSearch}
                      onSearchChange={setSupervisorSearch}
                      dateFrom={dateFrom}
                      dateTo={dateTo}
                      onDateFromChange={setDateFrom}
                      onDateToChange={setDateTo}
                      tierFilter={tierFilter}
                      onTierFilterChange={setTierFilter}
                      onReset={resetSupervisorFilters}
                    />
                    <AsyncStateView
                      bare
                      data={latenessQuery.data}
                      isLoading={latenessQuery.isLoading}
                      isError={latenessQuery.isError}
                      error={latenessQuery.error as Error | null}
                      onRetry={() => latenessQuery.refetch()}
                    >
                      {() => (
                        <SupervisorLatenessTable
                          items={filteredSupervisors}
                          hasFilters={hasSupervisorFilters}
                          onResetFilters={resetSupervisorFilters}
                        />
                      )}
                    </AsyncStateView>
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
