"use client";

import type { FormEvent } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { ExpenseCategory } from "@/workspaces/fields/supervisor/features/finance/types/expense.types";

export const EXPENSE_CATEGORIES: ReadonlyArray<{ value: ExpenseCategory; label: string; color: string }> = [
  { value: "MEAL", label: "Makan", color: "#3b82f6" },
  { value: "TRANSPORT_FUEL", label: "Transportasi / bensin", color: "#14b8a6" },
  { value: "LODGING", label: "Penginapan", color: "#8b5cf6" },
  { value: "MATERIAL_SUPPLIES", label: "Material / perlengkapan", color: "#f59e0b" },
  { value: "OTHER", label: "Lainnya", color: "#94a3b8" },
];

interface ExpenseFormCardProps {
  supervisorTheme: boolean;
  areas: Array<{ area: { id: string; code: string; name: string; project: { id: string } } }>;
  selectedProjectId: string;
  areaId: string;
  category: ExpenseCategory;
  expenseDate: string;
  maxDate: string;
  amount: string;
  description: string;
  proof: File | null;
  progress: number | null;
  isPending: boolean;
  onAreaChange: (val: string) => void;
  onCategoryChange: (val: ExpenseCategory) => void;
  onDateChange: (val: string) => void;
  onAmountChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onProofChange: (file: File | null) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-border bg-surface-input px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-ring sm:h-9 sm:text-xs";

const localizedExpenseDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatLocalizedExpenseDate(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isNaN(date.getTime()) ? null : localizedExpenseDateFormatter.format(date);
}

export function ExpenseFormCard({
  supervisorTheme,
  areas,
  selectedProjectId,
  areaId,
  category,
  expenseDate,
  maxDate,
  amount,
  description,
  proof,
  progress,
  isPending,
  onAreaChange,
  onCategoryChange,
  onDateChange,
  onAmountChange,
  onDescriptionChange,
  onProofChange,
  onCancel,
  onSubmit,
}: ExpenseFormCardProps) {
  const projectAreas = areas.filter((item) => item.area.project.id === selectedProjectId);
  const localizedExpenseDate = supervisorTheme && expenseDate
    ? formatLocalizedExpenseDate(expenseDate)
    : null;

  return (
    <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-text-primary">
        Catat Pengeluaran
      </h2>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="expense-area" className="text-xs font-medium">Area *</Label>
            <select id="expense-area" required value={areaId} onChange={(e) => onAreaChange(e.target.value)} className={SELECT_CLASS}>
              <option value="">Pilih area</option>
              {projectAreas.map((item) => (
                <option key={item.area.id} value={item.area.id}>
                  {item.area.code} — {item.area.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-category" className="text-xs font-medium">Kategori *</Label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value as ExpenseCategory)}
              className={SELECT_CLASS}
            >
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-date" className="text-xs font-medium">Tanggal Pengeluaran *</Label>
            <Input
              id="expense-date"
              required
              type="date"
              max={maxDate}
              value={expenseDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="h-11 sm:h-9 sm:text-xs"
            />
            {localizedExpenseDate && (
              <p className="text-xs text-text-secondary">Tanggal dipilih: {localizedExpenseDate}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-amount" className="text-xs font-medium">Nominal (Rp) *</Label>
            <Input
              id="expense-amount"
              required
              min="1"
              step="1"
              type="number"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="Contoh: 50000"
              className="h-11 sm:h-9 sm:text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="expense-desc" className="text-xs font-medium">Keterangan *</Label>
          <Textarea
            id="expense-desc"
            required
            maxLength={2000}
            rows={3}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Jelaskan keperluan pengeluaran"
            className="text-sm sm:text-xs"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-input px-3 text-xs text-text-secondary hover:bg-surface-active/60">
          <ImagePlus className="size-4 shrink-0 text-text-muted" />
          <span className="truncate">
            {proof?.name ?? "Pilih bukti foto (JPG/PNG) *"}
          </span>
          <input
            required
            type="file"
            accept="image/jpeg,image/png"
            className="sr-only"
            onChange={(e) => onProofChange(e.target.files?.[0] ?? null)}
          />
        </label>

        {progress !== null && <p className="text-xs text-text-muted">Mengunggah bukti… {progress}%</p>}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onCancel} className="h-10 sm:h-9">
            Batal
          </Button>
          <Button type="submit" size="sm" disabled={progress !== null || isPending} className="h-10 sm:h-9">
            Simpan Pengeluaran
          </Button>
        </div>
      </form>
    </section>
  );
}
