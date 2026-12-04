"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/components/field/finance/ExpenseFormCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ExpenseCategory, ExpenseSummary } from "@/types/api/expense.types";

const formatRupiah = (value: string | number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value));

const getCategoryLabel = (category: ExpenseCategory) =>
  EXPENSE_CATEGORIES.find((entry) => entry.value === category)?.label ?? category;

interface OfficeFinanceSummaryCardProps {
  projects: Array<{ id: string; code: string; name: string }>;
  selectedProjectId: string;
  weekStart: string;
  weekEnd: string;
  summary?: ExpenseSummary;
  onProjectChange: (projectId: string) => void;
  onShiftWeek: (days: number) => void;
}

export function OfficeFinanceSummaryCard({
  projects,
  selectedProjectId,
  weekStart,
  weekEnd,
  summary,
  onProjectChange,
  onShiftWeek,
}: OfficeFinanceSummaryCardProps) {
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
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Select value={selectedProjectId} onValueChange={(val: string | null) => onProjectChange(val ?? "")}>
            <SelectTrigger aria-label="Pilih proyek untuk ringkasan mingguan" className="h-10 text-xs sm:h-9">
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

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu sebelumnya" onClick={() => onShiftWeek(-7)}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-xs font-medium text-text-secondary">{weekStart} – {weekEnd}</span>
          <Button type="button" variant="outline" size="icon-sm" aria-label="Minggu berikutnya" onClick={() => onShiftWeek(7)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="pt-4">
        <p className="text-xs text-text-secondary">Total Pengeluaran Minggu Ini</p>
        <p className="mt-1 text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
          {formatRupiah(summary?.totalAmount ?? 0)}
        </p>
        {slices.length > 0 ? (
          <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div
              aria-label="Diagram kategori pengeluaran"
              role="img"
              className="size-32 shrink-0 rounded-full border border-border"
              style={{ background: `conic-gradient(${slices.join(", ")})` }}
            />
            <ul className="space-y-1.5 text-xs text-text-secondary">
              {chart.map((item) => (
                <li key={item.category} className="flex items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: EXPENSE_CATEGORIES.find((e) => e.value === item.category)?.color ?? "#94a3b8" }}
                  />
                  <span className="font-medium text-text-primary">{getCategoryLabel(item.category)}:</span>{" "}
                  {formatRupiah(item.amount)} · {item.percentage}%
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
