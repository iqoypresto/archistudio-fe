"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/components/field/finance/ExpenseFormCard";
import { ReportMobileSearchBar } from "@/components/office/report/ReportFilterControls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProjectAreasQuery } from "@/hooks/area.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { cn } from "@/lib/utils";
import type { ExpenseCategory, ListOfficeExpensesQuery } from "@/types/api/expense.types";

interface OfficeExpenseFiltersProps {
  filters: ListOfficeExpensesQuery;
  projects: Array<{ id: string; code: string; name: string }>;
  onChange: (patch: Partial<ListOfficeExpensesQuery>) => void;
  onReset: () => void;
}

function countActiveExtraFilters(filters: ListOfficeExpensesQuery): number {
  return [
    Boolean(filters.projectId),
    Boolean(filters.areaId),
    Boolean(filters.category),
    Boolean(filters.dateFrom || filters.dateTo),
  ].filter(Boolean).length;
}

export function OfficeExpenseFilters({
  filters,
  projects,
  onChange,
  onReset,
}: OfficeExpenseFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const externalSearch = filters.search ?? "";
  const [prevExternalSearch, setPrevExternalSearch] = useState(externalSearch);
  const [searchInput, setSearchInput] = useState(externalSearch);
  if (externalSearch !== prevExternalSearch) {
    setPrevExternalSearch(externalSearch);
    setSearchInput(externalSearch);
  }
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === externalSearch) return;
    onChange({ search: trimmed || undefined });
  }, [debouncedSearch, externalSearch, onChange]);

  const areasQuery = useProjectAreasQuery(filters.projectId ?? "");
  const areas = areasQuery.data ?? [];
  const selectedProject = projects.find((p) => p.id === filters.projectId);
  const selectedArea = areas.find((a) => a.id === filters.areaId);
  const selectedCategory = EXPENSE_CATEGORIES.find((c) => c.value === filters.category);

  return (
    <div className="space-y-3">
      <ReportMobileSearchBar
        value={searchInput}
        placeholder="Cari keterangan, pengawas, proyek, atau area..."
        panelId="office-expense-filter-panel"
        mobileOpen={mobileOpen}
        activeCount={countActiveExtraFilters(filters)}
        onSearchChange={setSearchInput}
        onToggleOpen={() => setMobileOpen((prev) => !prev)}
      />

      <div id="office-expense-filter-panel" className={cn("space-y-3", !mobileOpen && "hidden lg:block")}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
          <div className="relative hidden min-w-56 flex-1 lg:block lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              type="text"
              maxLength={100}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari keterangan, pengawas, proyek, atau area..."
              className="h-9 pl-8 text-xs"
            />
          </div>

          <div className="w-full lg:w-52">
            <Select
              value={filters.projectId ?? "ALL"}
              onValueChange={(val: string | null) =>
                onChange({ projectId: !val || val === "ALL" ? undefined : val, areaId: undefined })
              }
            >
              <SelectTrigger aria-label="Filter proyek pengeluaran" className="h-11 text-sm lg:h-9 lg:text-xs">
                <SelectValue placeholder="Semua Proyek">
                  {selectedProject ? `${selectedProject.code} · ${selectedProject.name}` : "Semua Proyek"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="ALL">Semua Proyek</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.code} · {p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full lg:w-48">
            <Select
              value={filters.areaId ?? "ALL"}
              disabled={!filters.projectId || areasQuery.isLoading}
              onValueChange={(val: string | null) => onChange({ areaId: !val || val === "ALL" ? undefined : val })}
            >
              <SelectTrigger aria-label="Filter area pengeluaran" className="h-11 text-sm lg:h-9 lg:text-xs">
                <SelectValue placeholder="Semua Area">
                  {selectedArea ? `${selectedArea.code} · ${selectedArea.name}` : "Semua Area"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="ALL">Semua Area</SelectItem>
                {areas.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.code} · {a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-border/60 pt-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary lg:flex lg:items-center">
            <span className="hidden lg:inline">Periode:</span>
            <Input
              type="date"
              aria-label="Dari tanggal pengeluaran"
              value={filters.dateFrom ?? ""}
              max={filters.dateTo}
              onChange={(e) => onChange({ dateFrom: e.target.value || undefined })}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
            <span className="hidden text-text-muted lg:inline">—</span>
            <Input
              type="date"
              aria-label="Sampai tanggal pengeluaran"
              value={filters.dateTo ?? ""}
              min={filters.dateFrom}
              onChange={(e) => onChange({ dateTo: e.target.value || undefined })}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
            <div className="w-full lg:w-48">
              <Select
                value={filters.category ?? "ALL"}
                onValueChange={(val: string | null) =>
                  onChange({ category: !val || val === "ALL" ? undefined : (val as ExpenseCategory) })
                }
              >
                <SelectTrigger aria-label="Filter kategori pengeluaran" className="h-11 text-sm lg:h-9 lg:text-xs">
                  <SelectValue placeholder="Semua Kategori">
                    {selectedCategory ? selectedCategory.label : "Semua Kategori"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="ALL">Semua Kategori</SelectItem>
                  {EXPENSE_CATEGORIES.map((entry) => (
                    <SelectItem key={entry.value} value={entry.value}>{entry.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchInput("");
                onReset();
              }}
              className="h-11 w-full gap-1.5 px-3 text-xs text-text-secondary lg:h-9 lg:w-auto"
            >
              <RotateCcw className="size-3.5" /> Reset Filter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
