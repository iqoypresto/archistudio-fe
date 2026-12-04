"use client";

import { useCallback, useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { useExpenseSummaryQuery, useOfficeExpensesQuery } from "@/hooks/expense.hooks";
import { useProjectsQuery } from "@/hooks/project.hooks";
import { expenseApi } from "@/lib/api/expense.api";
import type { ListOfficeExpensesQuery } from "@/types/api/expense.types";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";
import { OfficeExpenseFilters } from "./OfficeExpenseFilters";
import { OfficeExpenseTable } from "./OfficeExpenseTable";
import { OfficeFinanceSummaryCard } from "./OfficeFinanceSummaryCard";

const DEFAULT_FILTERS: ListOfficeExpensesQuery = { page: 1, pageSize: 20 };

const todayJakarta = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

function mondayOf(dateValue: string): string {
  const d = new Date(`${dateValue}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function shiftDays(dateValue: string, days: number): string {
  const d = new Date(`${dateValue}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function hasActiveFilters(filters: ListOfficeExpensesQuery): boolean {
  return Boolean(
    filters.projectId ||
    filters.areaId ||
    filters.category ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.search,
  );
}

export function OfficeFinanceContent() {
  const projectsQuery = useProjectsQuery({ page: 1, pageSize: 100 }, { surface: "office", staleTime: 2 * 60_000 });
  const projects = projectsQuery.data?.data ?? [];

  const [filters, setFilters] = useState<ListOfficeExpensesQuery>(DEFAULT_FILTERS);
  const [summaryProjectOverride, setSummaryProjectOverride] = useState("");
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayJakarta()));
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);

  const summaryProjectId = summaryProjectOverride || filters.projectId || projects[0]?.id || "";
  const activeFilters = hasActiveFilters(filters);
  const summaryQuery = useExpenseSummaryQuery(summaryProjectId, weekStart, "office");
  const listQuery = useOfficeExpensesQuery(filters, { keepPreviousData: true });

  const handleFilterPatch = useCallback((patch: Partial<ListOfficeExpensesQuery>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
  }, []);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  async function exportWeek() {
    if (!summaryProjectId) return;
    try {
      const file = await expenseApi.exportCsv(summaryProjectId, weekStart, "office");
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `pengeluaran-${weekStart}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ekspor gagal.");
    }
  }

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title="Laporan Keuangan"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Keuangan"
            description="Ringkasan mingguan per proyek dan riwayat pengeluaran lapangan lintas proyek beserta bukti fotonya."
          />
        }
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void exportWeek()}
            disabled={!summaryProjectId}
            className="h-10 w-full gap-1.5 text-xs sm:h-9 sm:w-auto"
          >
            <FileDown className="size-3.5" /> Ekspor Excel (CSV)
          </Button>
        }
      />

      <OfficeFinanceSummaryCard
        projects={projects}
        selectedProjectId={summaryProjectId}
        weekStart={weekStart}
        weekEnd={shiftDays(weekStart, 6)}
        summary={summaryQuery.data}
        onProjectChange={setSummaryProjectOverride}
        onShiftWeek={(days) => setWeekStart((d) => shiftDays(d, days))}
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-text-primary">Riwayat Pengeluaran</h2>
        </div>

        <div className="p-4 sm:px-5">
          <OfficeExpenseFilters
            filters={filters}
            projects={projects}
            onChange={handleFilterPatch}
            onReset={handleReset}
          />
        </div>

        <AsyncStateView
          isLoading={listQuery.isLoading}
          isError={listQuery.isError}
          error={listQuery.error}
          data={listQuery.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => void listQuery.refetch()}
          emptyTitle={activeFilters ? "Tidak ada pengeluaran yang cocok dengan filter" : "Belum ada pengeluaran tercatat"}
          emptyDescription={
            activeFilters
              ? "Coba ubah proyek, area, kategori, rentang tanggal, atau kata kunci pencarian."
              : "Catatan pengeluaran yang dikirim pengawas lapangan akan ditampilkan di sini."
          }
          emptyAction={
            activeFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(res) => (
            <OfficeExpenseTable
              data={res.data}
              meta={res.meta}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={(pageSize) => setFilters((prev) => ({ ...prev, pageSize, page: 1 }))}
              isUpdating={listQuery.isPlaceholderData}
              onPreviewFile={setPreviewFile}
            />
          )}
        </AsyncStateView>
      </section>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
