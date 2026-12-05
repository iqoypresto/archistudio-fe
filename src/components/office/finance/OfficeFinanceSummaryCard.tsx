"use client";

import { ChevronLeft, ChevronRight, FileDown } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/components/field/finance/ExpenseFormCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatIdDate } from "@/lib/utils/office-format";
import type { ExpenseCategory, ExpenseSummary } from "@/types/api/expense.types";

const formatRupiah = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));

const getCategoryLabel = (category: ExpenseCategory) =>
  EXPENSE_CATEGORIES.find((entry) => entry.value === category)?.label ?? category;

const OFFICE_CATEGORY_COLOR: Record<ExpenseCategory, string> = {
  MATERIAL_SUPPLIES: "var(--dv-1)",
  TRANSPORT_FUEL: "var(--dv-2)",
  MEAL: "var(--dv-3)",
  LODGING: "var(--dv-4)",
  OTHER: "var(--dv-5)",
};

interface OfficeFinanceSummaryCardProps {
  projects: Array<{ id: string; code: string; name: string }>;
  selectedProjectId: string;
  weekStart: string;
  weekEnd: string;
  summary?: ExpenseSummary;
  onProjectChange: (projectId: string) => void;
  onShiftWeek: (days: number) => void;
  onExportCsv: () => void;
  isExportDisabled?: boolean;
}

export function OfficeFinanceSummaryCard({
  projects,
  selectedProjectId,
  weekStart,
  weekEnd,
  summary,
  onProjectChange,
  onShiftWeek,
  onExportCsv,
  isExportDisabled = false,
}: OfficeFinanceSummaryCardProps) {
  const selectedProject = projects.find((item) => item.id === selectedProjectId);
  const categories = [...(summary?.categories ?? [])]
    .filter((item) => Number(item.amount) > 0)
    .sort((a, b) => Number(b.amount) - Number(a.amount));

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-xs">
          <Select value={selectedProjectId} onValueChange={(val: string | null) => onProjectChange(val ?? "")}>
            <SelectTrigger aria-label="Pilih proyek untuk ringkasan mingguan" className="h-11 text-xs md:h-9">
              <SelectValue placeholder="Pilih proyek aktif">
                {selectedProject ? `${selectedProject.code} · ${selectedProject.name}` : "Pilih proyek aktif"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>{project.code} · {project.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu sebelumnya" onClick={() => onShiftWeek(-7)}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="text-xs font-medium text-text-secondary">
              {formatIdDate(weekStart)} s.d. {formatIdDate(weekEnd)}
            </span>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu berikutnya" onClick={() => onShiftWeek(7)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={onExportCsv}
            disabled={isExportDisabled}
            className="h-11 w-full gap-1.5 text-xs sm:w-auto md:h-9"
          >
            <FileDown className="size-3.5" aria-hidden="true" />
            <span>Ekspor CSV Minggu Ini</span>
          </Button>
        </div>
      </div>

      <div className="pt-4">
        <p className="text-xs text-text-secondary">Total Pengeluaran Minggu Ini</p>
        <p className="mt-1 text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
          {formatRupiah(summary?.totalAmount ?? 0)}
        </p>

        {categories.length > 0 ? (
          <div className="mt-4 space-y-3.5">
            <div
              role="img"
              aria-label="Proporsi kategori pengeluaran minggu ini"
              className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-active"
            >
              {categories.map((item) => (
                <div
                  key={item.category}
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: OFFICE_CATEGORY_COLOR[item.category],
                  }}
                  title={`${getCategoryLabel(item.category)}: ${item.percentage}%`}
                />
              ))}
            </div>

            <ul className="divide-y divide-border/60 text-xs tabular-nums">
              {categories.map((item) => (
                <li key={item.category} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 items-center gap-2 text-text-primary">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: OFFICE_CATEGORY_COLOR[item.category] }}
                    />
                    <span className="truncate font-medium">{getCategoryLabel(item.category)}</span>
                  </span>
                  <span className="shrink-0 text-text-secondary">
                    <strong className="font-semibold text-text-primary">{formatRupiah(item.amount)}</strong>{" "}
                    <span className="text-text-muted">({item.percentage}%)</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-3 text-xs text-text-muted">Belum ada pengeluaran pada minggu ini.</p>
        )}
      </div>
    </section>
  );
}
