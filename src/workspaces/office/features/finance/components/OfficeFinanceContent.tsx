"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Download, Eye } from "lucide-react";
import { toast } from "sonner";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import type { ExpenseCategory, ExpenseItem } from "@/workspaces/office/features/finance/types/expense.types";
import { saveBlob } from "@/shared/lib/download";
import { officeFinanceApi } from "@/workspaces/office/features/finance/api/office-finance.api";
import {
  useOfficeExpenseListQuery,
  useOfficeExpenseSummaryQuery,
} from "@/workspaces/office/features/finance/hooks/office-finance.hooks";

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  MEAL: "Konsumsi",
  TRANSPORT_FUEL: "Transportasi & BBM",
  LODGING: "Penginapan",
  MATERIAL_SUPPLIES: "Material & Perlengkapan",
  OTHER: "Lainnya",
};

const todayJakarta = () =>
  new Intl.DateTimeFormat("en-CA", {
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

function formatIdDate(dateValue: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${dateValue.slice(0, 10)}T00:00:00Z`));
}

function rupiah(value: string | number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function proofFile(item: ExpenseItem): ProjectFilePreviewItem {
  return {
    id: item.proofStoredFileId,
    fileName: `bukti-${item.expenseDate.slice(0, 10)}.jpg`,
    mimeType: "image/jpeg",
    sizeBytes: 0,
    uploadedAt: null,
    contentPath: item.proofContentPath,
  };
}

export function OfficeFinanceContent() {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [weekStart, setWeekStart] = useState(() => mondayOf(todayJakarta()));
  const [page, setPage] = useState(1);
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const projectsQuery = useProjectsQuery(
    { status: "BERJALAN", page: 1, pageSize: 100 },
    { surface: "office" },
  );
  const projects = projectsQuery.data?.data ?? [];
  const projectId = selectedProjectId || projects[0]?.id || "";
  const listQuery = useOfficeExpenseListQuery(projectId, page);
  const summaryQuery = useOfficeExpenseSummaryQuery(projectId, weekStart);
  const expenses = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta;

  async function exportWeek(): Promise<void> {
    if (!projectId) return;
    try {
      setIsExporting(true);
      const blob = await officeFinanceApi.exportCsv(projectId, weekStart);
      saveBlob(blob, `pengeluaran-${weekStart}.csv`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Ekspor gagal.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        title="Laporan Keuangan"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Keuangan"
            description="Ringkasan mingguan dan riwayat pengeluaran proyek aktif. Data bersifat baca saja untuk Office."
          />
        }
        action={
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 sm:h-9 sm:w-auto"
            onClick={() => void exportWeek()}
            disabled={!projectId || isExporting}
          >
            <Download className="size-4" />
            {isExporting ? "Mengekspor..." : "Ekspor CSV"}
          </Button>
        }
      />

      <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
        <label className="flex w-full flex-col gap-1.5 text-xs font-medium text-text-secondary sm:max-w-md">
          Proyek aktif
          <select
            value={projectId}
            onChange={(event) => {
              setSelectedProjectId(event.target.value);
              setPage(1);
            }}
            disabled={projectsQuery.isLoading || projects.length === 0}
            className="h-11 rounded-lg border border-border bg-surface-input px-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9"
          >
            {projects.length === 0 ? <option value="">Tidak ada proyek aktif</option> : null}
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.code} · {project.name}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="flex min-w-0 items-center gap-2 text-xs text-text-muted">
            <CalendarDays className="size-4 shrink-0" />
            Minggu mulai {formatIdDate(weekStart)}
          </span>
          <div className="flex shrink-0 gap-1.5">
            <Button type="button" variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => setWeekStart((value) => shiftDays(value, -7))}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button type="button" variant="outline" size="icon" aria-label="Minggu berikutnya" onClick={() => setWeekStart((value) => shiftDays(value, 7))}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <p className="text-xs font-medium text-text-muted">Total pengeluaran minggu ini</p>
          <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-text-primary">
            {rupiah(summaryQuery.data?.totalAmount ?? 0)}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {summaryQuery.data
              ? `${formatIdDate(summaryQuery.data.weekStart)} – ${formatIdDate(summaryQuery.data.weekEnd)}`
              : "Pilih proyek aktif untuk melihat ringkasan."}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-text-primary">Rincian per kategori</h2>
          <AsyncStateView
            isLoading={summaryQuery.isLoading}
            isError={summaryQuery.isError}
            error={summaryQuery.error}
            data={summaryQuery.data?.categories ?? []}
            isEmpty={(items) => items.length === 0}
            onRetry={() => void summaryQuery.refetch()}
            emptyTitle="Belum ada pengeluaran"
            emptyDescription="Belum ada pengeluaran untuk proyek dan minggu ini."
          >
            {(categories) => (
              <ul className="mt-3 space-y-3">
                {categories.map((item) => (
                  <li key={item.category}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate text-text-secondary">{CATEGORY_LABELS[item.category]}</span>
                      <span className="shrink-0 font-medium text-text-primary">{rupiah(item.amount)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-active">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }} />
                    </div>
                    <p className="mt-1 text-[11px] text-text-muted">{item.count} transaksi · {item.percentage}%</p>
                  </li>
                ))}
              </ul>
            )}
          </AsyncStateView>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border p-4 sm:px-5">
          <h2 className="text-sm font-semibold text-text-primary">Riwayat pengeluaran</h2>
          <p className="mt-1 text-xs text-text-muted">Bukti transaksi dapat dibuka untuk ditinjau.</p>
        </div>
        <AsyncStateView
          isLoading={listQuery.isLoading || projectsQuery.isLoading}
          isError={listQuery.isError || projectsQuery.isError}
          error={listQuery.error ?? projectsQuery.error}
          data={expenses}
          isEmpty={(items) => items.length === 0}
          onRetry={() => void listQuery.refetch()}
          emptyTitle={projects.length === 0 ? "Belum ada proyek aktif" : "Belum ada pengeluaran"}
          emptyDescription={projects.length === 0 ? "Proyek aktif akan muncul di sini." : "Riwayat pengeluaran proyek ini akan muncul di sini."}
        >
          {(items) => (
            <>
              <ul className="divide-y divide-border/70">
                {items.map((item) => (
                  <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-surface-active px-2 py-1 text-[11px] font-medium text-text-secondary">{CATEGORY_LABELS[item.category]}</span>
                        <span className="text-xs text-text-muted">{formatIdDate(item.expenseDate)}</span>
                      </div>
                      <p className="text-sm font-medium text-text-primary">{item.description}</p>
                      <p className="text-xs text-text-muted">{item.area.code} · {item.area.name} · {item.supervisor.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                      <span className="text-sm font-semibold text-text-primary">{rupiah(item.amount)}</span>
{(item.proofPhotos?.length ? item.proofPhotos : [{ storedFileId: item.proofStoredFileId, contentPath: item.proofContentPath }]).map((photo, index) => (                      <Button key={photo.storedFileId}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-10 gap-1.5 text-xs sm:h-9"
                        onClick={() => openProjectFile(proofFile({ ...item, proofStoredFileId: photo.storedFileId, proofContentPath: photo.contentPath }), setPreviewFile)}
                      >
                        <Eye className="size-3.5" /> Lihat Bukti {index + 1}
                      </Button>))}
                    </div>
                  </li>
                ))}
              </ul>
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs sm:px-5">
                  <Button type="button" variant="outline" size="sm" disabled={page <= 1 || listQuery.isFetching} onClick={() => setPage((value) => value - 1)}>
                    Sebelumnya
                  </Button>
                  <span className="text-text-muted">Hal {pagination.page} / {pagination.totalPages}</span>
                  <Button type="button" variant="outline" size="sm" disabled={page >= pagination.totalPages || listQuery.isFetching} onClick={() => setPage((value) => value + 1)}>
                    Berikutnya
                  </Button>
                </div>
              )}
            </>
          )}
        </AsyncStateView>
      </section>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}
