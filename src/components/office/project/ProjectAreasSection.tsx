"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { AreaListItem } from "@/types/api/area.types";
import { AreaCard } from "./AreaCard";

type AreaAssignmentFilter = "ALL" | "INCOMPLETE" | "INACTIVE_SUPERVISOR";

const FILTER_OPTIONS = [
  { value: "ALL", label: "Semua" },
  { value: "INCOMPLETE", label: "Belum Lengkap" },
  { value: "INACTIVE_SUPERVISOR", label: "Pengawas Nonaktif" },
] as const;

interface ProjectAreasSectionProps {
  areas: AreaListItem[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  canEditArea: boolean;
  canViewHistory: boolean;
  onRetry: () => void;
  onAddArea: () => void;
  onEditArea: (area: AreaListItem) => void;
  onAssignSupervisor: (area: AreaListItem) => void;
  onAssignSiteManager: (area: AreaListItem) => void;
  onViewHistory: (area: AreaListItem) => void;
}

function getAreaAttentionPriority(area: AreaListItem): number {
  if (area.activeAssignment?.supervisor.isActive === false) return 0;
  if (!area.activeAssignment) return 1;
  if (!area.activeSiteManagerAssignment) return 2;
  return 3;
}

function filterAndSortAreas(
  areas: AreaListItem[],
  search: string,
  filter: AreaAssignmentFilter,
): AreaListItem[] {
  const query = search.trim().toLowerCase();
  return areas
    .filter((area) => {
      if (filter === "INCOMPLETE") {
        if (area.activeAssignment && area.activeSiteManagerAssignment) return false;
      } else if (filter === "INACTIVE_SUPERVISOR") {
        if (area.activeAssignment?.supervisor.isActive !== false) return false;
      }
      if (!query) return true;
      return (
        area.name.toLowerCase().includes(query) ||
        area.code.toLowerCase().includes(query) ||
        (area.activeAssignment?.supervisor.name.toLowerCase().includes(query) ?? false) ||
        (area.activeSiteManagerAssignment?.siteManager.name.toLowerCase().includes(query) ?? false)
      );
    })
    .sort((a, b) => {
      const priorityDiff = getAreaAttentionPriority(a) - getAreaAttentionPriority(b);
      if (priorityDiff !== 0) return priorityDiff;
      return a.code.localeCompare(b.code, "id");
    });
}

export function ProjectAreasSection({
  areas,
  isLoading,
  isError,
  error,
  canEditArea,
  canViewHistory,
  onRetry,
  onAddArea,
  onEditArea,
  onAssignSupervisor,
  onAssignSiteManager,
  onViewHistory,
}: ProjectAreasSectionProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AreaAssignmentFilter>("ALL");

  const totalCount = areas?.length ?? 0;
  const hasFilters = Boolean(search.trim() || statusFilter !== "ALL");
  const visibleAreas = useMemo(
    () => (areas ? filterAndSortAreas(areas, search, statusFilter) : undefined),
    [areas, search, statusFilter],
  );

  const handleReset = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  return (
    <section className="rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-text-primary">Daftar Area &amp; Pengawas Lapangan</h2>
          <span className="text-xs text-text-muted tabular-nums">
            ({hasFilters && visibleAreas ? `${visibleAreas.length} / ${totalCount}` : totalCount})
          </span>
        </div>
        {canEditArea && (
          <Button type="button" size="sm" onClick={onAddArea} className="h-11 gap-1.5 px-3 text-xs md:h-8">
            <Plus className="size-3.5" /> Tambah Area
          </Button>
        )}
      </div>

      {totalCount > 0 && (
        <div className="flex flex-col gap-2.5 border-b border-border/70 px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              type="text"
              maxLength={100}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kode area, atau pengawas…"
              className="h-10 pl-8 text-xs md:h-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              ariaLabel="Filter status penugasan area"
              options={FILTER_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
              className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto"
            />
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="h-9 gap-1.5 px-2.5 text-xs text-text-secondary"
              >
                <RotateCcw className="size-3.5" /> Reset Filter
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="p-5">
        <AsyncStateView
          bare
          isLoading={isLoading}
          isError={isError}
          error={error}
          data={visibleAreas}
          isEmpty={(list) => list.length === 0}
          onRetry={onRetry}
          emptyTitle={hasFilters ? "Tidak ada area yang cocok dengan filter" : "Project belum memiliki area"}
          emptyDescription={
            hasFilters
              ? "Coba ubah kata kunci pencarian atau pilih status penugasan lainnya."
              : canEditArea
                ? "Tambahkan area pertama dan tetapkan supervisor aktif untuk memulai pelaporan harian."
                : "Belum ada area aktif yang tersedia untuk ditampilkan."
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(list) => (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((area) => (
                <AreaCard
                  key={area.id}
                  area={area}
                  canEditArea={canEditArea}
                  canViewHistory={canViewHistory}
                  onEdit={onEditArea}
                  onAssignSupervisor={onAssignSupervisor}
                  onAssignSiteManager={onAssignSiteManager}
                  onViewHistory={onViewHistory}
                />
              ))}
            </div>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}
