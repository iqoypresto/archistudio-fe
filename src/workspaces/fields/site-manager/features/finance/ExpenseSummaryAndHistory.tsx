"use client";

import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { formatIdDate } from "@/shared/lib/formatters";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import type { PaginationMeta } from "@/core/types/api.types";
import type { ExpenseCategory, ExpenseItem, ExpenseSummary } from "@/workspaces/fields/site-manager/features/finance/types/expense.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";

interface ExpenseSummaryAndHistoryProps {
  supervisorTheme: boolean;
  projects: Array<{ id: string; name: string }>;
  selectedProjectId: string;
  weekStart: string;
  weekEnd: string;
  summary?: ExpenseSummary;
  items?: ExpenseItem[];
  meta?: PaginationMeta;
  page: number;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onProjectChange: (projectId: string) => void;
  onShiftWeek: (days: number) => void;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onPreviewFile: (file: ProjectFilePreviewItem) => void;
}

const rupiah = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));

const categoryLabel = (category: ExpenseCategory) =>
  EXPENSE_CATEGORIES.find((entry) => entry.value === category)?.label ?? category;

const weekDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const weekYearFormatter = new Intl.DateTimeFormat("id-ID", {
  year: "numeric",
  timeZone: "UTC",
});

function formatWeekRange(start: string, end: string): string {
  const startDate = new Date(start + "T00:00:00Z");
  const endDate = new Date(end + "T00:00:00Z");
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return start + " – " + end;
  }
  const startYear = weekYearFormatter.format(startDate);
  const endYear = weekYearFormatter.format(endDate);
  if (startYear === endYear) {
    return weekDateFormatter.format(startDate) + " – " + weekDateFormatter.format(endDate) + " " + endYear;
  }
  return weekDateFormatter.format(startDate) + " " + startYear + " – "
    + weekDateFormatter.format(endDate) + " " + endYear;
}

export function ExpenseSummaryAndHistory({
  supervisorTheme,
  projects,
  selectedProjectId,
  weekStart,
  weekEnd,
  summary,
  items,
  meta,
  page,
  isLoading,
  isError,
  error,
  onProjectChange,
  onShiftWeek,
  onRetry,
  onPageChange,
  onPreviewFile,
}: ExpenseSummaryAndHistoryProps) {
  const selectedProject = projects.find((item) => item.id === selectedProjectId);
  const chart = summary?.categories ?? [];
  const slices = chart
    .filter((item) => Number(item.amount) > 0)
    .reduce<{ offset: number; stops: string[] }>(
      (acc, item) => {
        const color = EXPENSE_CATEGORIES.find((entry) => entry.value === item.category)?.color ?? "#94a3b8";
        const next = acc.offset + item.percentage;
        return { offset: next, stops: [...acc.stops, `${color} ${acc.offset}% ${next}%`] };
      },
      { offset: 0, stops: [] },
    ).stops;

  return (
    <>
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <Select value={selectedProjectId} onValueChange={(val: string | null) => onProjectChange(val ?? "")}>
              <SelectTrigger aria-label="Pilih proyek aktif" className="h-10 text-xs sm:h-9">
                <SelectValue placeholder="Pilih proyek aktif">{selectedProject?.name ?? "Pilih proyek aktif"}</SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {projects.map((project) => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu sebelumnya" onClick={() => onShiftWeek(-7)}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="text-xs font-medium text-text-secondary">
              {supervisorTheme ? formatWeekRange(weekStart, weekEnd) : weekStart + " – " + weekEnd}
            </span>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu berikutnya" onClick={() => onShiftWeek(7)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="pt-4">
          <p className="text-xs text-text-secondary">Total Pengeluaran Minggu Ini</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">{rupiah(summary?.totalAmount ?? 0)}</p>
          {slices.length > 0 ? (
            <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div aria-label="Diagram kategori pengeluaran" role="img" className="size-32 shrink-0 rounded-full border border-border" style={{ background: `conic-gradient(${slices.join(", ")})` }} />
              <ul className="space-y-1.5 text-xs text-text-secondary">
                {chart.map((item) => (
                  <li key={item.category} className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: EXPENSE_CATEGORIES.find((e) => e.value === item.category)?.color ?? "#94a3b8" }} />
                    <span className="font-medium text-text-primary">{categoryLabel(item.category)}:</span> {rupiah(item.amount)} · {item.percentage}%
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-xs text-text-muted">Belum ada pengeluaran pada minggu ini.</p>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-text-primary">Riwayat Pengeluaran</h2>
        </div>

        <AsyncStateView
          isLoading={isLoading}
          isError={isError}
          error={error}
          data={items}
          isEmpty={(list) => list.length === 0}
          onRetry={onRetry}
          emptyTitle="Belum ada pengeluaran tercatat"
          emptyDescription="Catatan pengeluaran untuk proyek terpilih akan ditampilkan di sini."
        >
          {(list) => (
            <>
              <ul className="divide-y divide-border/70">
                {list.map((item) => (
                  <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-text-primary">{categoryLabel(item.category)} · {rupiah(item.amount)}</p>
                      <p className="text-xs text-text-muted">{formatIdDate(item.expenseDate)} · {item.project.name} / {item.area.name}</p>
                      <p className="text-xs text-text-secondary">{item.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
{(item.proofPhotos?.length ? item.proofPhotos : [{ storedFileId: item.proofStoredFileId, contentPath: item.proofContentPath }]).map((photo, index) => (                      <Button key={photo.storedFileId}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9 gap-1.5 text-xs"
                        onClick={() => openProjectFile({ id: photo.storedFileId, fileName: `bukti-${item.expenseDate.slice(0, 10)}.jpg`, mimeType: "image/jpeg", sizeBytes: 0, uploadedAt: null, contentPath: photo.contentPath }, onPreviewFile)}
                      >
                        <Eye className="size-3.5" /> Lihat Bukti {index + 1}
                      </Button>))}
                    </div>
                  </li>
                ))}
              </ul>
              {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs sm:px-5">
                  <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Sebelumnya</Button>
                  <span className="text-text-muted">Hal {page} / {meta.totalPages}</span>
                  <Button type="button" variant="outline" size="sm" disabled={!meta.hasNextPage} onClick={() => onPageChange(page + 1)}>Berikutnya</Button>
                </div>
              )}
            </>
          )}
        </AsyncStateView>
      </section>
    </>
  );
}
