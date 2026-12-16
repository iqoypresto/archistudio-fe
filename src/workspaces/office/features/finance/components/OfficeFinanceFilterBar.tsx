"use client";

import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { SegmentedControl } from "@/shared/components/ui/SegmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";
import {
  CATEGORY_OPTIONS,
  PERIOD_NAV_LABELS,
  PERIOD_OPTIONS,
  PROJECT_STATUS_LABELS,
  SORT_OPTIONS,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type {
  ExpenseCategory,
  ExpensePeriod,
  ExpenseSortBy,
  FinanceProjectOption,
} from "@/workspaces/office/features/finance/types/expense.types";

const ALL_SENTINEL = "__ALL__";

export interface OfficeFinanceFilterState {
  projectId: string;
  period: ExpensePeriod;
  anchorDate: string;
  areaId: string;
  category: ExpenseCategory | "";
  sortBy: ExpenseSortBy;
}

export interface OfficeFinanceFilterBarProps {
  projects: FinanceProjectOption[];
  isLoadingProjects: boolean;
  areas: AreaListItem[];
  isLoadingAreas: boolean;
  filters: OfficeFinanceFilterState;
  periodLabel: string;
  hasNonDefaultFilters: boolean;
  onProjectChange: (projectId: string) => void;
  onPeriodChange: (period: ExpensePeriod) => void;
  onAnchorDateChange: (dateValue: string) => void;
  onShiftPeriod: (delta: -1 | 1) => void;
  onResetToToday: () => void;
  onAreaChange: (areaId: string) => void;
  onCategoryChange: (category: ExpenseCategory | "") => void;
  onSortByChange: (sortBy: ExpenseSortBy) => void;
  onResetFilters: () => void;
}

interface FinanceSelectOption {
  value: string;
  label: string;
}

interface FinanceSelectFieldProps {
  label: string;
  ariaLabel: string;
  value: string;
  options: readonly FinanceSelectOption[];
  placeholder: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  className?: string;
}

function FinanceSelectField({
  label, ariaLabel, value, options, placeholder, disabled, onChange, className,
}: FinanceSelectFieldProps) {
  const selectValue = value || ALL_SENTINEL;
  const selectedLabel =
    options.find((opt) => (opt.value || ALL_SENTINEL) === selectValue)?.label ?? placeholder;

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      <Select
        value={selectValue}
        disabled={disabled}
        onValueChange={(next: string | null) => onChange(!next || next === ALL_SENTINEL ? "" : next)}
      >
        <SelectTrigger aria-label={ariaLabel} className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
          <SelectValue placeholder={placeholder}>{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map((opt) => {
            const optionValue = opt.value || ALL_SENTINEL;
            return (
              <SelectItem key={optionValue} value={optionValue}>
                {opt.label}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}

export function OfficeFinanceFilterBar({
  projects, isLoadingProjects, areas, isLoadingAreas, filters, periodLabel, hasNonDefaultFilters,
  onProjectChange, onPeriodChange, onAnchorDateChange, onShiftPeriod, onResetToToday,
  onAreaChange, onCategoryChange, onSortByChange, onResetFilters,
}: OfficeFinanceFilterBarProps) {
  const navLabels = PERIOD_NAV_LABELS[filters.period];
  const isMonthly = filters.period === "monthly";
  const emptyProjectLabel = isLoadingProjects ? "Memuat proyek..." : "Tidak ada proyek tersedia";
  const projectOptions: FinanceSelectOption[] =
    projects.length === 0
      ? [{ value: "", label: emptyProjectLabel }]
      : projects.map((p) => ({
          value: p.id,
          label: `${p.code} · ${p.name} [${PROJECT_STATUS_LABELS[p.status] ?? p.status}]`,
        }));
  const areaOptions: FinanceSelectOption[] = [
    { value: "", label: "Semua Area" },
    ...areas.map((a) => ({ value: a.id, label: `${a.code} · ${a.name}` })),
  ];
  const categoryOptions: FinanceSelectOption[] = [
    { value: "", label: "Semua Kategori" },
    ...CATEGORY_OPTIONS,
  ];

  return (
    <section
      aria-label="Filter laporan keuangan"
      className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:px-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <FinanceSelectField
          label="Proyek"
          ariaLabel="Pilih proyek"
          value={filters.projectId}
          options={projectOptions}
          placeholder={emptyProjectLabel}
          disabled={isLoadingProjects || projects.length === 0}
          onChange={onProjectChange}
          className="w-full lg:max-w-md"
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-text-secondary">Periode</span>
          <SegmentedControl
            options={PERIOD_OPTIONS}
            value={filters.period}
            onChange={onPeriodChange}
            ariaLabel="Pilih periode laporan"
            fullWidth
            className="sm:w-auto [&_button]:min-h-11 sm:[&_button]:min-h-9 sm:[&_button]:h-9"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-text-primary">
          <CalendarDays className="size-4 shrink-0 text-text-secondary" aria-hidden="true" />
          <span>{periodLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="icon" className="size-11 sm:size-9" aria-label={navLabels.prev} onClick={() => onShiftPeriod(-1)}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <input
            type={isMonthly ? "month" : "date"}
            aria-label={navLabels.input}
            value={isMonthly ? filters.anchorDate.slice(0, 7) : filters.anchorDate}
            onChange={(event) => {
              if (!event.target.value) return;
              onAnchorDateChange(isMonthly ? `${event.target.value}-01` : event.target.value);
            }}
            className="h-11 min-w-40 flex-1 rounded-lg border border-border bg-surface-input px-3 text-sm text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:flex-none sm:text-xs"
          />
          <Button type="button" variant="outline" size="icon" className="size-11 sm:size-9" aria-label={navLabels.next} onClick={() => onShiftPeriod(1)}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" className="h-11 px-3 text-xs sm:h-9" onClick={onResetToToday}>
            Periode Ini
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
        <FinanceSelectField label="Area" ariaLabel="Filter area" value={filters.areaId} options={areaOptions} placeholder="Semua Area" disabled={!filters.projectId || isLoadingAreas} onChange={onAreaChange} />
        <FinanceSelectField label="Kategori" ariaLabel="Filter kategori" value={filters.category} options={categoryOptions} placeholder="Semua Kategori" onChange={(val) => onCategoryChange(val as ExpenseCategory | "")} />
        <FinanceSelectField label="Urutkan" ariaLabel="Urutkan pengeluaran" value={filters.sortBy} options={SORT_OPTIONS} placeholder="Terbaru" onChange={(val) => onSortByChange((val || "newest") as ExpenseSortBy)} />
        {hasNonDefaultFilters ? (
          <Button type="button" variant="outline" className="h-11 gap-1.5 px-3 text-xs sm:h-9" onClick={onResetFilters}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </Button>
        ) : null}
      </div>
    </section>
  );
}
