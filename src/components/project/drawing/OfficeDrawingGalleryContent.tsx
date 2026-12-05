"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { Loader2, RotateCcw, Search, Upload } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ServerPagination } from "@/components/ui/ServerPagination";
import { useArchiveDrawingMutation, useDrawingUpload, useProjectDrawingsQuery } from "@/hooks/drawing.hooks";
import { useProjectDetailQuery } from "@/hooks/project.hooks";
import { cn } from "@/lib/utils";
import { resolveDrawingPermissions } from "@/lib/validation/drawing.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { PaginationMeta } from "@/types/api";
import type { DrawingItem } from "@/types/api/drawing.types";
import { ConfirmArchiveDrawingDialog } from "./ConfirmArchiveDrawingDialog";
import { DrawingPreviewModal } from "./DrawingPreviewModal";
import { OfficeDrawingGrid } from "./OfficeDrawingGrid";

type DrawingViewMode = "ACTIVE" | "ARCHIVED";
type DrawingSort = "newest" | "oldest" | "name";

const PAGE_SIZE_OPTIONS = [12, 24, 48] as const;
const SORT_LABELS: Record<DrawingSort, string> = { newest: "Terbaru", oldest: "Terlama", name: "Nama (A-Z)" };
const DRAWING_VIEW_OPTIONS = [{ value: "ACTIVE", label: "Aktif" }, { value: "ARCHIVED", label: "Diarsipkan" }] as const;

function buildMeta(totalItems: number, page: number, pageSize: number): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return { page: safePage, pageSize, totalItems, totalPages, hasNextPage: safePage < totalPages, hasPreviousPage: safePage > 1 };
}

function toTimestamp(iso: string | null): number {
  return iso ? new Date(iso).getTime() : 0;
}

export function OfficeDrawingGalleryContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const isOwner = role === "OWNER";
  const [viewMode, setViewMode] = useState<DrawingViewMode>("ACTIVE");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<DrawingSort>("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<DrawingItem | null>(null);

  const project = useProjectDetailQuery(projectId, "office").data;
  const { canView, canManage, isProjectReadOnly } = resolveDrawingPermissions(role, project);
  const drawingsQuery = useProjectDrawingsQuery(
    projectId,
    isOwner && viewMode === "ARCHIVED" ? { includeArchived: true } : undefined,
    { enabled: canView },
    "office",
  );
  const archiveMutation = useArchiveDrawingMutation(projectId);
  const { uploadDrawing, isUploading } = useDrawingUpload(projectId);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const scoped = (drawingsQuery.data ?? []).filter((item) =>
      isOwner && viewMode === "ARCHIVED" ? Boolean(item.archivedAt) : !item.archivedAt,
    );
    const matched = q ? scoped.filter((item) => item.fileName.toLowerCase().includes(q)) : scoped;
    return [...matched].sort((a, b) => {
      if (sortBy === "name") return a.fileName.localeCompare(b.fileName, "id");
      const diff = toTimestamp(a.uploadedAt) - toTimestamp(b.uploadedAt);
      return sortBy === "oldest" ? diff : -diff;
    });
  }, [drawingsQuery.data, isOwner, search, sortBy, viewMode]);

  const meta = buildMeta(filteredItems.length, page, pageSize);
  const pageOffset = (meta.page - 1) * meta.pageSize;
  const paginatedItems = useMemo(
    () => filteredItems.slice(pageOffset, pageOffset + meta.pageSize),
    [filteredItems, pageOffset, meta.pageSize],
  );

  const hasFilters = Boolean(search.trim() || sortBy !== "newest");
  const handleReset = () => { setSearch(""); setSortBy("newest"); setPage(1); };
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await uploadDrawing(file);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker={project ? `${project.code} · ${project.name}` : undefined}
        title="Drawing"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Drawing"
            description={
              canManage
                ? "Galeri gambar desain arsitektur proyek. Unggah file JPG, PNG, atau WebP (maks. 4 MB)."
                : isProjectReadOnly
                  ? "Proyek berada di Archive sehingga galeri Drawing bersifat baca saja."
                  : "Galeri gambar desain arsitektur proyek dalam mode lihat saja."
            }
          />
        }
        action={
          canManage ? (
            <label
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full cursor-pointer gap-1.5 text-xs focus-within:ring-2 focus-within:ring-ring sm:w-auto",
              )}
            >
              {isUploading ? <><Loader2 className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none" /> Mengunggah…</> : <><Upload className="size-3.5" /> Unggah Drawing</>}
              <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={isUploading} className="sr-only" />
            </label>
          ) : undefined
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-5">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari nama file drawing…"
              className="h-11 pl-8 lg:h-9 lg:text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <SegmentedControl
                ariaLabel="Filter status drawing"
                options={DRAWING_VIEW_OPTIONS}
                value={viewMode}
                onChange={(val) => { setViewMode(val); setPage(1); }}
                className="grid w-full auto-cols-fr grid-flow-col sm:inline-flex sm:w-auto"
              />
            )}
            <div className="w-full sm:w-36">
              <Select value={sortBy} onValueChange={(val: string | null) => { setSortBy((val as DrawingSort) ?? "newest"); setPage(1); }}>
                <SelectTrigger aria-label="Urutkan drawing" className="h-10 text-xs sm:h-9">
                  <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="oldest">Terlama</SelectItem>
                  <SelectItem value="name">Nama (A-Z)</SelectItem>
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

        <div className="p-4 sm:p-5">
          <AsyncStateView
            bare
            isLoading={drawingsQuery.isLoading}
            isError={drawingsQuery.isError}
            error={drawingsQuery.error}
            data={paginatedItems}
            isEmpty={(items) => items.length === 0}
            onRetry={() => drawingsQuery.refetch()}
            emptyTitle={search ? "Drawing tidak ditemukan" : "Belum ada Drawing"}
            emptyDescription={search ? "Coba kata kunci nama file yang berbeda." : canManage ? "Unggah gambar desain JPG, PNG, atau WebP (maks. 4 MB) agar dapat diakses tim." : "Belum ada gambar desain Drawing pada proyek ini."}
            emptyAction={hasFilters ? <Button type="button" variant="outline" size="sm" onClick={handleReset}>Reset Filter</Button> : undefined}
          >
            {(items) => <OfficeDrawingGrid items={items} pageOffset={pageOffset} canManage={canManage} isArchiving={archiveMutation.isPending} onPreview={setPreviewIndex} onArchive={setArchiveTarget} />}
          </AsyncStateView>
        </div>

        {meta.totalItems > 0 && (
          <div className="border-t border-border bg-surface px-4 py-3 sm:px-5">
            <ServerPagination meta={meta} showSummary pageSizeOptions={PAGE_SIZE_OPTIONS} onPageChange={setPage} onPageSizeChange={(nextSize) => { setPageSize(nextSize); setPage(1); }} />
          </div>
        )}
      </section>

      <DrawingPreviewModal drawings={filteredItems} activeIndex={previewIndex} onChangeIndex={setPreviewIndex} />
      <ConfirmArchiveDrawingDialog drawing={archiveTarget} onClose={() => setArchiveTarget(null)} isSubmitting={archiveMutation.isPending} onConfirm={(id) => archiveMutation.mutate(id, { onSuccess: () => setArchiveTarget(null) })} />
    </div>
  );
}
