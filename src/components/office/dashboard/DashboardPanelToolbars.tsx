import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { DashboardAreaStatusItem, SupervisorLatenessItem } from "@/types/api/dashboard.types";

export type DashboardAreaFilter = "ALL" | "UNREPORTED" | "LATE" | "UNASSIGNED";
export type DisciplineTier = "ALL" | "GOOD" | "LOW";

export function filterDashboardAreas(
  areas: DashboardAreaStatusItem[],
  statusFilter: DashboardAreaFilter,
  query: string,
): DashboardAreaStatusItem[] {
  const q = query.trim().toLowerCase();
  return areas.filter((area) => {
    if (statusFilter === "UNREPORTED" && area.status !== "BELUM_LAPOR") return false;
    if (statusFilter === "LATE" && area.status !== "TERLAMBAT") return false;
    if (statusFilter === "UNASSIGNED" && area.status !== "BELUM_DITUGASKAN" && Boolean(area.supervisor)) return false;
    return !q || `${area.areaCode} ${area.areaName} ${area.projectCode} ${area.projectName} ${area.supervisor?.name ?? ""}`.toLowerCase().includes(q);
  });
}

export function filterDashboardSupervisors(
  items: SupervisorLatenessItem[],
  tier: DisciplineTier,
  query: string,
): SupervisorLatenessItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (tier === "GOOD" && item.onTimePercentage < 80) return false;
    if (tier === "LOW" && item.onTimePercentage >= 60) return false;
    return !q || item.supervisorName.toLowerCase().includes(q) || item.supervisorUsername.toLowerCase().includes(q);
  });
}

const AREA_STATUS_OPTIONS = [
  { value: "ALL", label: "Semua" },
  { value: "UNREPORTED", label: "Belum Lapor" },
  { value: "LATE", label: "Terlambat" },
  { value: "UNASSIGNED", label: "Belum Ditugaskan" },
] as const;

const TIER_OPTIONS = [
  { value: "ALL", label: "Semua" },
  { value: "GOOD", label: "≥ 80%" },
  { value: "LOW", label: "< 60%" },
] as const;

export function DashboardAreaToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onReset,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: DashboardAreaFilter;
  onStatusFilterChange: (val: DashboardAreaFilter) => void;
  onReset: () => void;
}) {
  const hasFilters = Boolean(search.trim() || statusFilter !== "ALL");

  return (
    <div className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-5">
      <div className="relative w-full lg:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari kode area, proyek, atau supervisor..."
          className="h-11 pl-8 lg:h-9 lg:text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          ariaLabel="Filter status area"
          options={AREA_STATUS_OPTIONS}
          value={statusFilter}
          onChange={onStatusFilterChange}
          className="w-full sm:w-auto"
        />
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-9 gap-1.5 px-2.5 text-xs text-text-secondary"
          >
            <RotateCcw className="size-3.5" /> Reset Filter
          </Button>
        )}
      </div>
    </div>
  );
}

export function DashboardSupervisorToolbar({
  search,
  onSearchChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  tierFilter,
  onTierFilterChange,
  onReset,
}: {
  search: string;
  onSearchChange: (val: string) => void;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (val: string) => void;
  onDateToChange: (val: string) => void;
  tierFilter: DisciplineTier;
  onTierFilterChange: (val: DisciplineTier) => void;
  onReset: () => void;
}) {
  const hasFilters = Boolean(search.trim() || dateFrom || dateTo || tierFilter !== "ALL");

  return (
    <div className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama atau username..."
            className="h-11 pl-8 sm:h-9 sm:text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary sm:flex sm:items-center">
          <span className="hidden sm:inline">Periode:</span>
          <Input
            type="date"
            aria-label="Dari tanggal"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="h-11 w-full tabular-nums sm:h-9 sm:w-36 sm:text-xs"
          />
          <span className="hidden text-text-muted sm:inline">—</span>
          <Input
            type="date"
            aria-label="Sampai tanggal"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => onDateToChange(e.target.value)}
            className="h-11 w-full tabular-nums sm:h-9 sm:w-36 sm:text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          ariaLabel="Filter tingkat disiplin"
          options={TIER_OPTIONS}
          value={tierFilter}
          onChange={onTierFilterChange}
          className="grid w-full auto-cols-fr grid-flow-col sm:inline-flex sm:w-auto"
        />
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="h-9 gap-1.5 px-2.5 text-xs text-text-secondary"
          >
            <RotateCcw className="size-3.5" /> Reset
          </Button>
        )}
      </div>
    </div>
  );
}
