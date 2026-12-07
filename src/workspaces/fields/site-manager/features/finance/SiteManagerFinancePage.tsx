"use client";

import { useMemo, useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { useExpenseListQuery, useExpenseSummaryQuery } from "@/workspaces/fields/site-manager/features/finance/hooks/expense.hooks";
import { expenseApi } from "@/workspaces/fields/site-manager/features/finance/api/expense.api";
import { ExpenseSummaryAndHistory } from "./ExpenseSummaryAndHistory";

const todayJakarta = () => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

function mondayOf(dateValue: string): string {
  const date = new Date(`${dateValue}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

function shiftDays(dateValue: string, days: number): string {
  const date = new Date(`${dateValue}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function SiteManagerFinancePage() {
  const bootstrap = useSiteManagerBootstrapQuery();
  const projects = useMemo(
    () => [...new Map((bootstrap.data?.areas ?? [])
      .filter(({ area }) => area.project.status === "BERJALAN")
      .map(({ area }) => [area.project.id, area.project])).values()],
    [bootstrap.data?.areas],
  );
  const [projectId, setProjectId] = useState("");
  const selectedProjectId = projectId || projects[0]?.id || "";
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayJakarta()));
  const [page, setPage] = useState(1);
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const list = useExpenseListQuery(selectedProjectId, "field", page);
  const summary = useExpenseSummaryQuery(selectedProjectId, weekStart, "field");

  async function exportWeek() {
    try {
      const file = await expenseApi.exportCsv(selectedProjectId, weekStart, "field");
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
    <div className="space-y-4 px-4 py-5 tabular-nums">
      <PageHeader
        title="Laporan Keuangan"
        action={(
          <Button type="button" variant="outline" size="sm" onClick={() => void exportWeek()} disabled={!selectedProjectId} className="h-10 w-full gap-1.5 text-xs sm:h-9 sm:w-auto">
            <FileDown className="size-3.5" /> Ekspor Excel (CSV)
          </Button>
        )}
      />
      <ExpenseSummaryAndHistory
        supervisorTheme={false}
        projects={projects}
        selectedProjectId={selectedProjectId}
        weekStart={weekStart}
        weekEnd={shiftDays(weekStart, 6)}
        summary={summary.data}
        items={list.data?.data}
        meta={list.data?.meta}
        page={page}
        isLoading={list.isLoading}
        isError={list.isError}
        error={list.error}
        onProjectChange={(nextId) => { setProjectId(nextId); setPage(1); }}
        onShiftWeek={(days) => setWeekStart((date) => shiftDays(date, days))}
        onRetry={() => void list.refetch()}
        onPageChange={setPage}
        onPreviewFile={setPreviewFile}
      />
      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
