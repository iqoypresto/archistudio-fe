"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useProjectAreasQuery } from "@/workspaces/office/features/projects/hooks/area.hooks";
import { useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { cn } from "@/shared/lib/cn";
import type { ListReportsQuery } from "@/workspaces/office/features/daily-reports/types/report.types";
import { ReportMobileSearchBar, ReportSecondaryFilterRow } from "./ReportFilterControls";

function countActiveExtraFilters(filters: ListReportsQuery): number {
  return [
    Boolean(filters.projectId),
    Boolean(filters.areaId),
    Boolean(filters.dateFrom || filters.dateTo),
    Boolean(filters.reportType),
    filters.sortOrder === "asc",
  ].filter(Boolean).length;
}

export function OfficeReportFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: ListReportsQuery;
  onChange: (patch: Partial<ListReportsQuery>) => void;
  onReset: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const externalSearch = filters.search ?? "";
  const [prevExternalSearch, setPrevExternalSearch] = useState(externalSearch);
  const [searchInput, setSearchInput] = useState(externalSearch);
  const lastExternalSearchRef = useRef(externalSearch);
  const skipNextDebounceRef = useRef(false);
  if (externalSearch !== prevExternalSearch) {
    setPrevExternalSearch(externalSearch);
    setSearchInput(externalSearch);
  }
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    const normalizedExternal = externalSearch.trim().slice(0, 100);
    if (lastExternalSearchRef.current !== externalSearch) {
      lastExternalSearchRef.current = externalSearch;
      skipNextDebounceRef.current = true;
    }
    const trimmed = debouncedSearch.trim().slice(0, 100);
    const normalizedInput = searchInput.trim().slice(0, 100);
    if (trimmed !== normalizedInput) return;
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false;
      if (trimmed === normalizedExternal) return;
    }
    if (trimmed === normalizedExternal) return;
    onChange({ search: trimmed || undefined });
  }, [debouncedSearch, externalSearch, onChange, searchInput]);

  const projects = useProjectsQuery({ page: 1, pageSize: 100 }, { staleTime: 2 * 60_000 }).data?.data ?? [];
  const areasQuery = useProjectAreasQuery(filters.projectId ?? "");
  const areas = areasQuery.data ?? [];
  const selectedProject = projects.find((p) => p.id === filters.projectId);
  const selectedArea = areas.find((a) => a.id === filters.areaId);
  const sortOrder = filters.sortOrder ?? "desc";

  return (
    <div className="space-y-3">
      <ReportMobileSearchBar
        value={searchInput}
        placeholder="Cari nomor, area, atau pengawas..."
        panelId="office-report-filter-panel"
        mobileOpen={mobileOpen}
        activeCount={countActiveExtraFilters(filters)}
        onSearchChange={setSearchInput}
        onToggleOpen={() => setMobileOpen((prev) => !prev)}
      />

      <div id="office-report-filter-panel" className={cn("space-y-3", !mobileOpen && "hidden lg:block")}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
          <div className="relative hidden min-w-56 flex-1 lg:block lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              type="text"
              aria-label="Cari laporan harian"
              maxLength={100}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nomor laporan, area, atau supervisor..."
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
              <SelectTrigger aria-label="Filter proyek" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
                <SelectValue placeholder="Semua Proyek">
                  {selectedProject ? `${selectedProject.code} · ${selectedProject.name}` : "Semua Proyek"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="ALL">Semua Proyek</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.code} · {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full lg:w-48">
            <Select
              value={filters.areaId ?? "ALL"}
              disabled={!filters.projectId || areasQuery.isLoading}
              onValueChange={(val: string | null) =>
                onChange({ areaId: !val || val === "ALL" ? undefined : val })
              }
            >
              <SelectTrigger aria-label="Filter area" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
                <SelectValue placeholder="Semua Area">
                  {selectedArea ? `${selectedArea.code} · ${selectedArea.name}` : "Semua Area"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="ALL">Semua Area</SelectItem>
                {areas.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.code} · {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <ReportSecondaryFilterRow
          dateFrom={filters.dateFrom}
          dateTo={filters.dateTo}
          reportType={filters.reportType}
          sortOrder={sortOrder}
          typeAriaLabel="Filter tipe laporan"
          sortAriaLabel="Urutan laporan"
          onDateFromChange={(dateFrom) => onChange({ dateFrom })}
          onDateToChange={(dateTo) => onChange({ dateTo })}
          onReportTypeChange={(reportType) => onChange({ reportType })}
          onSortOrderChange={(nextOrder) => onChange({ sortOrder: nextOrder })}
          onReset={() => {
            skipNextDebounceRef.current = true;
            setSearchInput("");
            onReset();
          }}
        />
      </div>
    </div>
  );
}
