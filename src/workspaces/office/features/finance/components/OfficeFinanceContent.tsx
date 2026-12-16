"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { saveBlob } from "@/shared/lib/download";
import { useProjectAreasQuery } from "@/workspaces/office/features/projects/hooks/area.hooks";
import { officeFinanceApi } from "@/workspaces/office/features/finance/api/office-finance.api";
import {
  useFinanceProjectsQuery, useOfficeExpenseListQuery, useOfficeExpenseSummaryQuery,
} from "@/workspaces/office/features/finance/hooks/office-finance.hooks";
import {
  formatFinancePeriodLabel, getDefaultFinanceAnchorDate, pickDefaultFinanceProjectId,
  resolveFinancePeriodRange, shiftFinanceAnchorDate,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type { ExpenseCategory, ExpenseItem, ExpensePeriod, ExpenseSortBy } from "@/workspaces/office/features/finance/types/expense.types";
import { OfficeExpenseProofModal } from "./OfficeExpenseProofModal";
import { OfficeFinanceFilterBar } from "./OfficeFinanceFilterBar";
import { OfficeFinanceHistorySection } from "./OfficeFinanceHistorySection";
import { OfficeFinanceSummarySection } from "./OfficeFinanceSummarySection";

export function OfficeFinanceContent() {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [period, setPeriod] = useState<ExpensePeriod>("weekly");
  const [anchorDate, setAnchorDate] = useState(() => getDefaultFinanceAnchorDate());
  const [areaId, setAreaId] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "">("");
  const [sortBy, setSortBy] = useState<ExpenseSortBy>("newest");
  const [page, setPage] = useState(1);
  const [proofItem, setProofItem] = useState<ExpenseItem | null>(null);
  const [exportingFormat, setExportingFormat] = useState<"csv" | "xlsx" | null>(null);

  const projectsQuery = useFinanceProjectsQuery();
  const projectId = selectedProjectId || pickDefaultFinanceProjectId(projectsQuery.projects);
  const areasQuery = useProjectAreasQuery(projectId, "office");

  const { dateFrom, dateTo } = resolveFinancePeriodRange(period, anchorDate);
  const periodLabel = formatFinancePeriodLabel(period, dateFrom, dateTo);
  const hasNonDefaultFilters =
    period !== "weekly" || anchorDate !== getDefaultFinanceAnchorDate() || Boolean(areaId) || Boolean(category) || sortBy !== "newest";

  const summaryParams = {
    projectId,
    period,
    anchorDate,
    areaId: areaId || undefined,
    category: category || undefined,
  };
  const summaryQuery = useOfficeExpenseSummaryQuery(summaryParams);
  const listQuery = useOfficeExpenseListQuery({
    projectId,
    dateFrom,
    dateTo,
    areaId: areaId || undefined,
    category: category || undefined,
    sortBy,
    page,
    pageSize: 30,
  });

  function resetFilters(): void {
    setPeriod("weekly");
    setAnchorDate(getDefaultFinanceAnchorDate());
    setAreaId("");
    setCategory("");
    setSortBy("newest");
    setPage(1);
  }

  async function handleExport(format: "csv" | "xlsx"): Promise<void> {
    if (!projectId || exportingFormat !== null) return;
    try {
      setExportingFormat(format);
      const result = format === "csv"
        ? await officeFinanceApi.exportCsv(summaryParams)
        : await officeFinanceApi.exportXlsx(summaryParams);
      saveBlob(result.blob, result.fileName);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ekspor laporan keuangan gagal.");
    } finally {
      setExportingFormat(null);
    }
  }

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title="Laporan Keuangan"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Keuangan"
            description="Ringkasan pengeluaran harian, mingguan, dan bulanan beserta riwayat transaksi proyek. Data bersifat baca saja untuk Office dan dapat diekspor ke CSV atau XLSX sesuai filter aktif."
          />
        }
        action={
          <>
            <Button type="button" variant="outline" className="h-11 flex-1 gap-2 sm:h-9 sm:flex-none" onClick={() => void handleExport("csv")} disabled={!projectId || exportingFormat !== null}>
              <Download className="size-4" aria-hidden="true" />
              <span>{exportingFormat === "csv" ? "Mengekspor CSV..." : "Ekspor CSV"}</span>
            </Button>
            <Button type="button" variant="outline" className="h-11 flex-1 gap-2 sm:h-9 sm:flex-none" onClick={() => void handleExport("xlsx")} disabled={!projectId || exportingFormat !== null}>
              <FileSpreadsheet className="size-4" aria-hidden="true" />
              <span>{exportingFormat === "xlsx" ? "Mengekspor XLSX..." : "Ekspor XLSX"}</span>
            </Button>
          </>
        }
      />

      <OfficeFinanceFilterBar
        projects={projectsQuery.projects}
        isLoadingProjects={projectsQuery.isLoading}
        areas={areasQuery.data ?? []}
        isLoadingAreas={areasQuery.isLoading}
        filters={{ projectId, period, anchorDate, areaId, category, sortBy }}
        periodLabel={periodLabel}
        hasNonDefaultFilters={hasNonDefaultFilters}
        onProjectChange={(id) => { setSelectedProjectId(id); setAreaId(""); setPage(1); }}
        onPeriodChange={(next) => { setPeriod(next); setPage(1); }}
        onAnchorDateChange={(next) => { setAnchorDate(next); setPage(1); }}
        onShiftPeriod={(delta) => { setAnchorDate((cur) => shiftFinanceAnchorDate(period, cur, delta)); setPage(1); }}
        onResetToToday={() => { setAnchorDate(getDefaultFinanceAnchorDate()); setPage(1); }}
        onAreaChange={(next) => { setAreaId(next); setPage(1); }}
        onCategoryChange={(next) => { setCategory(next); setPage(1); }}
        onSortByChange={(next) => { setSortBy(next); setPage(1); }}
        onResetFilters={resetFilters}
      />

      <OfficeFinanceSummarySection
        period={period}
        periodLabel={periodLabel}
        hasProject={Boolean(projectId)}
        isLoading={projectsQuery.isLoading || summaryQuery.isLoading}
        isFetching={summaryQuery.isFetching}
        isError={projectsQuery.isError || summaryQuery.isError}
        error={summaryQuery.error ?? projectsQuery.error}
        data={summaryQuery.data}
        onRetry={() => void (projectsQuery.isError ? projectsQuery.refetch() : summaryQuery.refetch())}
      />

      <OfficeFinanceHistorySection
        periodLabel={periodLabel}
        hasProject={Boolean(projectId)}
        hasActiveSecondaryFilters={Boolean(areaId) || Boolean(category) || sortBy !== "newest"}
        isLoading={projectsQuery.isLoading || listQuery.isLoading}
        isFetching={listQuery.isFetching}
        isPlaceholderData={listQuery.isPlaceholderData}
        isError={projectsQuery.isError || listQuery.isError}
        error={listQuery.error ?? projectsQuery.error}
        items={listQuery.data?.data}
        pagination={listQuery.data?.meta}
        page={page}
        onPageChange={setPage}
        onOpenProof={setProofItem}
        onRetry={() => void (projectsQuery.isError ? projectsQuery.refetch() : listQuery.refetch())}
        onResetFilters={resetFilters}
      />

      <OfficeExpenseProofModal item={proofItem} onClose={() => setProofItem(null)} />
    </div>
  );
}
