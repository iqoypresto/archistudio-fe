"use client";

import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { SegmentedControl } from "@/shared/components/ui/SegmentedControl";
import { UnderlineTabsBar } from "@/shared/components/ui/UnderlineTabsNav";
import { useArchivedProjectsQuery, useRestoreProjectMutation } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { useAuthStore } from "@/core/auth/auth.store";
import { officeCapabilities } from "@/workspaces/office/policies/office-access.policy";
import type { ArchivedProjectItem, ArchiveType } from "@/workspaces/office/features/projects/types/project.types";
import { ArchiveYearTable } from "./ArchiveYearTable";
import { RestoreProjectDialog } from "./RestoreProjectDialog";

type ArchiveTypeFilter = "ALL" | ArchiveType;

const ARCHIVE_TYPE_OPTIONS = [
  { value: "ALL", label: "Semua" },
  { value: "COMPLETED", label: "Selesai" },
  { value: "MANUAL", label: "Arsip Manual" },
] as const;

export function ProjectArchiveContent() {
  const role = useAuthStore((state) => state.user?.role);
  const capabilities = officeCapabilities(role);
  const canViewArchive = capabilities.canViewArchive;
  const canRestoreProjects = capabilities.canArchiveProjects;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState<ArchiveTypeFilter>("ALL");
  const [projectToRestore, setProjectToRestore] = useState<ArchivedProjectItem | null>(null);

  const archiveQuery = useArchivedProjectsQuery(
    {
      search: debouncedSearch.trim() || undefined,
      year: selectedYear === "ALL" ? undefined : Number(selectedYear),
      archiveType: typeFilter,
    },
    { enabled: canViewArchive },
  );
  const restoreMutation = useRestoreProjectMutation(() => setProjectToRestore(null));

  const view = archiveQuery.data;
  const allGroups = view?.years ?? [];
  const completedCount = view?.completed ?? 0;
  const manualCount = view?.manual ?? 0;
  const visibleGroups = view?.groups ?? [];
  const activeSelectedYear =
    selectedYear === "ALL" || !view || view.years.some((item) => String(item.year) === selectedYear)
      ? selectedYear
      : "ALL";
  const hasFilters = Boolean(search.trim() || activeSelectedYear !== "ALL" || typeFilter !== "ALL");

  const handleResetFilters = () => {
    setSearch("");
    setSelectedYear("ALL");
    setTypeFilter("ALL");
  };

  if (!canViewArchive) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Halaman Archive Project hanya dapat diakses oleh Owner dan Admin.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Archive Project"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Archive Project"
            description="Daftar proyek yang telah selesai atau diarsipkan manual per tahun tindakan. Bersifat baca saja hingga dipulihkan oleh Owner."
          />
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <UnderlineTabsBar
          ariaLabel="Filter tahun arsip proyek"
          activeValue={activeSelectedYear}
          onChange={setSelectedYear}
          items={[
            { value: "ALL", label: "Semua Tahun", count: view?.total ?? 0 },
            ...allGroups.map((g) => ({ value: String(g.year), label: String(g.year), count: g.count })),
          ]}
          rightSlot={`${completedCount} selesai · ${manualCount} arsip manual`}
        />

        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              aria-label="Cari proyek di arsip"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, nama proyek, klien, atau lokasi..."
              className="h-11 pl-8 sm:h-9 sm:text-xs"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SegmentedControl
              ariaLabel="Filter jenis arsip"
              options={ARCHIVE_TYPE_OPTIONS}
              value={typeFilter}
              onChange={setTypeFilter}
              className="grid w-full auto-cols-fr grid-flow-col sm:inline-flex sm:w-auto"
            />
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="h-11 shrink-0 gap-1.5 px-3 text-xs text-text-secondary sm:h-9"
              >
                <RotateCcw className="size-3.5" />
                Reset Filter
              </Button>
            )}
          </div>
        </div>

        <AsyncStateView
          isLoading={archiveQuery.isLoading}
          isError={archiveQuery.isError}
          error={archiveQuery.error}
          data={visibleGroups}
          isEmpty={(groups) => groups.length === 0}
          onRetry={() => archiveQuery.refetch()}
          emptyTitle={hasFilters ? "Tidak ada arsip yang cocok dengan filter" : "Belum ada proyek di Archive"}
          emptyDescription={
            hasFilters
              ? "Coba ubah kata kunci pencarian atau reset filter tahun dan jenis arsip."
              : "Proyek yang ditandai selesai atau diarsipkan manual oleh Owner akan muncul otomatis di sini menurut tahun tindakan."
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" onClick={handleResetFilters} className="h-10 gap-1.5 text-xs sm:h-9">
                <RotateCcw className="size-3.5" />
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(groups) => (
            <div className="divide-y divide-border border-t border-border">
              {groups.map((group) => (
                <ArchiveYearTable
                  key={group.year}
                  year={group.year}
                  projects={group.projects}
                  isOwner={canRestoreProjects}
                  onRestore={setProjectToRestore}
                />
              ))}
            </div>
          )}
        </AsyncStateView>
      </section>

      {canRestoreProjects && (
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
