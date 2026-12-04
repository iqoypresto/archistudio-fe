"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProjectAreasQuery } from "@/hooks/area.hooks";
import { useProjectsQuery } from "@/hooks/project.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { cn } from "@/lib/utils";
import type { ListOfficeSiteManagerReportsQuery, SiteManagerReportType } from "@/types/api/site-manager-report.types";
import { ReportMobileSearchBar } from "./ReportFilterControls";

const TYPE_LABELS: Record<string, string> = { ALL: "Semua Tipe", WEEKLY: "Rutin", URGENT: "Mendesak" };

function countActiveExtraFilters(filters: ListOfficeSiteManagerReportsQuery): number {
  return [
    Boolean(filters.projectId),
    Boolean(filters.areaId),
    Boolean(filters.type),
    Boolean(filters.dateFrom || filters.dateTo),
    filters.sortOrder === "asc",
  ].filter(Boolean).length;
}

export function OfficeSiteManagerReportFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: ListOfficeSiteManagerReportsQuery;
  onChange: (patch: Partial<ListOfficeSiteManagerReportsQuery>) => void;
  onReset: () => void;
}) {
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

  const projects = useProjectsQuery({ page: 1, pageSize: 100 }, { staleTime: 2 * 60_000 }).data?.data ?? [];
  const areasQuery = useProjectAreasQuery(filters.projectId ?? "");
  const areas = areasQuery.data ?? [];
  const selectedProject = projects.find((p) => p.id === filters.projectId);
  const selectedArea = areas.find((a) => a.id === filters.areaId);
  const typeVal = filters.type ?? "ALL";
  const sortOrder = filters.sortOrder ?? "desc";

  return (
    <div className="space-y-3">
      <ReportMobileSearchBar
        value={searchInput}
        placeholder="Cari proyek, area, Site Manager, atau isi..."
        panelId="office-sm-report-filter-panel"
        mobileOpen={mobileOpen}
        activeCount={countActiveExtraFilters(filters)}
        onSearchChange={setSearchInput}
        onToggleOpen={() => setMobileOpen((prev) => !prev)}
      />

      <div id="office-sm-report-filter-panel" className={cn("space-y-3", !mobileOpen && "hidden lg:block")}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
          <div className="relative hidden min-w-56 flex-1 lg:block lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              type="text"
              maxLength={100}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari proyek, area, Site Manager, atau isi..."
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
              <SelectTrigger aria-label="Filter proyek" className="h-11 text-sm lg:h-9 lg:text-xs">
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
              <SelectTrigger aria-label="Filter area" className="h-11 text-sm lg:h-9 lg:text-xs">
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
              aria-label="Dari tanggal"
              value={filters.dateFrom ?? ""}
              max={filters.dateTo}
              onChange={(e) => onChange({ dateFrom: e.target.value || undefined })}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
            <span className="hidden text-text-muted lg:inline">—</span>
            <Input
              type="date"
              aria-label="Sampai tanggal"
              value={filters.dateTo ?? ""}
              min={filters.dateFrom}
              onChange={(e) => onChange({ dateTo: e.target.value || undefined })}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:items-center">
            <div className="w-full lg:w-36">
              <Select
                value={typeVal}
                onValueChange={(val: string | null) =>
                  onChange({ type: !val || val === "ALL" ? undefined : (val as SiteManagerReportType) })
                }
              >
                <SelectTrigger aria-label="Filter tipe laporan" className="h-11 text-sm lg:h-9 lg:text-xs">
                  <SelectValue placeholder="Semua Tipe">{TYPE_LABELS[typeVal]}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="ALL">Semua Tipe</SelectItem>
                  <SelectItem value="WEEKLY">Rutin</SelectItem>
                  <SelectItem value="URGENT">Mendesak</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full lg:w-40">
              <Select
                value={sortOrder}
                onValueChange={(val: string | null) => onChange({ sortOrder: val === "asc" ? "asc" : "desc" })}
              >
                <SelectTrigger aria-label="Urutan laporan" className="h-11 text-sm lg:h-9 lg:text-xs">
                  <SelectValue>{sortOrder === "asc" ? "Terlama dahulu" : "Terbaru dahulu"}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="desc">Terbaru dahulu</SelectItem>
                  <SelectItem value="asc">Terlama dahulu</SelectItem>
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
              className="col-span-2 h-11 w-full gap-1.5 px-3 text-xs text-text-secondary lg:col-span-1 lg:h-9 lg:w-auto"
            >
              <RotateCcw className="size-3.5" /> Reset Filter
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
