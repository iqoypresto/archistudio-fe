"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UnderlineTabsBar } from "@/components/ui/UnderlineTabsNav";
import { useArchivedProjectsQuery, useRestoreProjectMutation } from "@/hooks/project.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { groupArchivedProjectsByYear, resolveProjectArchiveActions } from "@/lib/validation/project.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { ArchivedProjectItem, ArchiveType } from "@/types/api/project.types";
import { ArchiveYearTable } from "./ArchiveYearTable";
import { RestoreProjectDialog } from "./RestoreProjectDialog";

type ArchiveTypeFilter = "ALL" | ArchiveType;
type ArchiveSort = "actionDesc" | "actionAsc" | "nameAsc";

const SORT_LABELS: Record<ArchiveSort, string> = {
  actionDesc: "Tindakan Terbaru",
  actionAsc: "Tindakan Terlama",
  nameAsc: "Nama (A-Z)",
};

const ARCHIVE_TYPE_OPTIONS = [
  { value: "ALL", label: "Semua" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "MANUAL", label: "Arsip Manual" },
] as const;

function sortArchivedProjects(projects: ArchivedProjectItem[], sortBy: ArchiveSort): ArchivedProjectItem[] {
  return [...projects].sort((a, b) => {
    if (sortBy === "nameAsc") return a.name.localeCompare(b.name, "id");
    const diff = new Date(a.archivedActionAt).getTime() - new Date(b.archivedActionAt).getTime();
    return sortBy === "actionAsc" ? diff : -diff;
  });
}

export function ProjectArchiveContent() {
  const role = useAuthStore((state) => state.user?.role);
  const { canViewArchive } = resolveProjectArchiveActions(role);
  const isOwner = role === "OWNER";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState<ArchiveTypeFilter>("ALL");
  const [sortBy, setSortBy] = useState<ArchiveSort>("actionDesc");
  const [projectToRestore, setProjectToRestore] = useState<ArchivedProjectItem | null>(null);

  const archiveQuery = useArchivedProjectsQuery({ search: debouncedSearch.trim() || undefined }, { enabled: canViewArchive });
  const restoreMutation = useRestoreProjectMutation(() => setProjectToRestore(null));

  const allItems = useMemo(() => archiveQuery.data ?? [], [archiveQuery.data]);
  const allGroups = useMemo(() => groupArchivedProjectsByYear(allItems), [allItems]);
  const completedCount = allItems.filter((item) => item.archiveType === "COMPLETED").length;
  const manualCount = allItems.filter((item) => item.archiveType === "MANUAL").length;

  const visibleGroups = useMemo(() => {
    const byYear = selectedYear === "ALL" ? allGroups : allGroups.filter((g) => String(g.year) === selectedYear);
    const orderedGroups = sortBy === "actionAsc" ? [...byYear].sort((a, b) => a.year - b.year) : byYear;
    return orderedGroups
      .map((g) => {
        const filtered = typeFilter === "ALL" ? g.projects : g.projects.filter((p) => p.archiveType === typeFilter);
        return { ...g, projects: sortArchivedProjects(filtered, sortBy) };
      })
      .filter((g) => g.projects.length > 0);
  }, [allGroups, selectedYear, typeFilter, sortBy]);

  if (!canViewArchive) {
    return <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">Halaman Archive Project hanya dapat diakses oleh Owner dan Admin.</div>;
  }

  const hasFilters = Boolean(search.trim() || selectedYear !== "ALL" || typeFilter !== "ALL" || sortBy !== "actionDesc");
  const handleReset = () => {
    setSearch("");
    setSelectedYear("ALL");
    setTypeFilter("ALL");
    setSortBy("actionDesc");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Archive Project"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Archive Project"
            description="Daftar proyek yang telah selesai atau diarsipkan manual per tahun tindakan. Proyek arsip bersifat baca saja hingga dipulihkan oleh Owner."
          />
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <UnderlineTabsBar
          ariaLabel="Filter tahun arsip proyek"
          activeValue={selectedYear}
          onChange={setSelectedYear}
          items={[
            { value: "ALL", label: "Semua Tahun", count: allItems.length },
            ...allGroups.map((g) => ({ value: String(g.year), label: String(g.year), count: g.projects.length })),
          ]}
          rightSlot={`${completedCount} selesai, ${manualCount} arsip manual (baca saja)`}
        />

        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-5">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, nama proyek, klien, atau lokasi…"
              className="h-11 pl-8 lg:h-9 lg:text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              ariaLabel="Filter jenis arsip"
              options={ARCHIVE_TYPE_OPTIONS}
              value={typeFilter}
              onChange={setTypeFilter}
              className="grid w-full auto-cols-fr grid-flow-col sm:inline-flex sm:w-auto"
            />
            <div className="w-full sm:w-42">
              <Select value={sortBy} onValueChange={(val: string | null) => setSortBy((val as ArchiveSort) ?? "actionDesc")}>
                <SelectTrigger aria-label="Urutkan arsip proyek" className="h-10 text-xs sm:h-9">
                  <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="actionDesc">Tindakan Terbaru</SelectItem>
                  <SelectItem value="actionAsc">Tindakan Terlama</SelectItem>
                  <SelectItem value="nameAsc">Nama (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {hasFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-9 gap-1.5 px-2.5 text-xs text-text-secondary">
                <RotateCcw className="size-3.5" /> Reset Filter
              </Button>
            )}
          </div>
        </div>

        <AsyncStateView
          bare
          isLoading={archiveQuery.isLoading}
          isError={archiveQuery.isError}
          error={archiveQuery.error}
          data={visibleGroups}
          isEmpty={(groups) => groups.length === 0}
          onRetry={() => archiveQuery.refetch()}
          emptyTitle={hasFilters ? "Tidak ada arsip proyek yang cocok" : "Belum ada proyek di Archive"}
          emptyDescription={
            hasFilters
              ? "Coba ubah tahun, jenis arsip, atau kata kunci pencarian."
              : "Proyek yang ditandai selesai atau diarsipkan manual oleh Owner akan muncul otomatis di sini menurut tahun tindakan."
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(groups) => (
            <div className="divide-y divide-border border-t border-border">
              {groups.map((group) => (
                <ArchiveYearTable key={group.year} year={group.year} projects={group.projects} isOwner={isOwner} onRestore={setProjectToRestore} />
              ))}
            </div>
          )}
        </AsyncStateView>
      </section>

      {isOwner && (
        <RestoreProjectDialog
          isOpen={Boolean(projectToRestore)}
          onClose={() => setProjectToRestore(null)}
          targetProject={projectToRestore}
          onConfirm={(id, payload) => restoreMutation.mutate({ id, payload })}
          isSubmitting={restoreMutation.isPending}
        />
      )}
    </div>
  );
}
