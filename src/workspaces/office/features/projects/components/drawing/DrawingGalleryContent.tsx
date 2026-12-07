"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { Loader2, Search, Upload } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { SegmentedControl } from "@/shared/components/ui/SegmentedControl";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { useArchiveDrawingMutation, useDrawingUpload, useProjectDrawingsQuery } from "@/workspaces/office/features/projects/hooks/drawing.hooks";
import { useProjectDetailQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { formatIdDate } from "@/shared/lib/formatters";
import { useAuthStore } from "@/core/auth/auth.store";
import { officeCapabilities } from "@/workspaces/office/policies/office-access.policy";
import type { DrawingItem } from "@/workspaces/office/features/projects/types/drawing.types";
import { ConfirmArchiveDrawingDialog } from "./ConfirmArchiveDrawingDialog";
import { DrawingPreviewModal } from "./DrawingPreviewModal";

type DrawingViewMode = "ACTIVE" | "ARCHIVED";

const DRAWING_VIEW_OPTIONS = [
  { value: "ACTIVE", label: "Aktif" },
  { value: "ARCHIVED", label: "Diarsipkan" },
] as const;

export function DrawingGalleryContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const capabilities = officeCapabilities(role);
  const canViewArchivedDrawings = capabilities.canViewArchivedDrawings;
  const [viewMode, setViewMode] = useState<DrawingViewMode>("ACTIVE");
  const [search, setSearch] = useState("");
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<DrawingItem | null>(null);

  const project = useProjectDetailQuery(projectId, "office").data;
  const isProjectReadOnly = project?.status === "SELESAI" || Boolean(project?.archivedAt);
  const canManage = capabilities.canManageDrawings && !isProjectReadOnly;

  const drawingsQuery = useProjectDrawingsQuery(
    projectId,
    canViewArchivedDrawings && viewMode === "ARCHIVED" ? { includeArchived: true } : undefined,
    undefined,
    "office",
  );
  const archiveMutation = useArchiveDrawingMutation(projectId);
  const { uploadDrawing, isUploading } = useDrawingUpload(projectId);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const items = (drawingsQuery.data ?? []).filter((item) =>
      canViewArchivedDrawings && viewMode === "ARCHIVED" ? Boolean(item.archivedAt) : !item.archivedAt,
    );
    return q ? items.filter((item) => item.fileName.toLowerCase().includes(q)) : items;
  }, [drawingsQuery.data, canViewArchivedDrawings, search, viewMode]);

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
            <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-within:ring-2 focus-within:ring-ring sm:h-9 sm:w-auto">
              {isUploading ? <><Loader2 className="size-3.5 animate-spin" /> Mengunggah...</> : <><Upload className="size-3.5" /> Unggah Drawing</>}
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
          ) : undefined
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama file drawing..."
              className="h-11 pl-8 sm:h-9 sm:text-xs"
            />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {canViewArchivedDrawings && (
              <SegmentedControl
                ariaLabel="Filter status drawing"
                options={DRAWING_VIEW_OPTIONS}
                value={viewMode}
                onChange={setViewMode}
                className="grid w-full auto-cols-fr grid-flow-col sm:inline-flex sm:w-auto"
              />
            )}
            <span className="text-xs text-text-muted">
              {filteredItems.length} gambar · Ketuk gambar untuk pratinjau penuh
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <AsyncStateView
            isLoading={drawingsQuery.isLoading}
            isError={drawingsQuery.isError}
            error={drawingsQuery.error}
            data={filteredItems}
            isEmpty={(items) => items.length === 0}
            onRetry={() => drawingsQuery.refetch()}
            emptyTitle={search ? "Drawing tidak ditemukan" : "Belum ada Drawing"}
            emptyDescription={
              search
                ? "Coba kata kunci nama file yang berbeda."
                : canManage
                  ? "Unggah gambar desain JPG, PNG, atau WebP (maks. 4 MB) agar dapat diakses tim."
                  : "Belum ada gambar desain Drawing pada proyek ini."
            }
          >
            {(items) => (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                  <article key={item.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface-input/40 transition-colors hover:border-white/20">
                    <button
                      type="button"
                      aria-label={`Pratinjau ${item.fileName}`}
                      onClick={() => setPreviewIndex(index)}
                      className="group relative aspect-4/3 w-full overflow-hidden bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <StoredFileImage contentPath={item.contentPath} alt={item.fileName} variant="thumb" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" fallbackClassName="h-full w-full" />
                    </button>
                    <div className="flex items-center justify-between gap-2 p-3.5">
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate text-[13px] font-medium text-text-primary">{item.fileName}</p>
                        <p className="text-xs text-text-muted">{formatIdDate(item.uploadedAt)} · {Math.max(1, Math.round(item.sizeBytes / 1024))} KB</p>
                      </div>
                      {item.archivedAt ? (
                        <StatusIndicator tone="muted" className="shrink-0 text-[11px]">Diarsipkan</StatusIndicator>
                      ) : canManage ? (
                        <Button type="button" variant="outline" size="sm" className="h-10 shrink-0 px-3 text-xs text-text-secondary hover:text-text-primary md:h-8 md:px-2.5" onClick={() => setArchiveTarget(item)} disabled={archiveMutation.isPending}>
                          Arsipkan
                        </Button>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </AsyncStateView>
        </div>
      </section>

      <DrawingPreviewModal drawings={filteredItems} activeIndex={previewIndex} onChangeIndex={setPreviewIndex} />
      <ConfirmArchiveDrawingDialog
        drawing={archiveTarget}
        onClose={() => setArchiveTarget(null)}
        isSubmitting={archiveMutation.isPending}
        onConfirm={(id) => archiveMutation.mutate(id, { onSuccess: () => setArchiveTarget(null) })}
      />
    </div>
  );
}
