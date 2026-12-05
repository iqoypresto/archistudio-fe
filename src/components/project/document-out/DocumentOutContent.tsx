"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { Loader2, RotateCcw, Search, Upload } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UnderlineTabsBar } from "@/components/ui/UnderlineTabsNav";
import { useDeleteProjectDocumentMutation, useProjectDocumentsQuery, useProjectDocumentUpload } from "@/hooks/project-document.hooks";
import { useProjectDetailQuery } from "@/hooks/project.hooks";
import { cn } from "@/lib/utils";
import { getDocumentTypeLabel, PROJECT_DOCUMENT_ACCEPT, resolveProjectDocumentPermissions } from "@/lib/validation/project-document.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { ProjectDocumentItem, ProjectDocumentType } from "@/types/api/project-document.types";
import { ConfirmDeleteDocumentDialog } from "./ConfirmDeleteDocumentDialog";
import { DocumentOutList } from "./DocumentOutList";

type DocumentSort = "newest" | "oldest" | "name";

const SORT_LABELS: Record<DocumentSort, string> = { newest: "Terbaru", oldest: "Terlama", name: "Nama (A-Z)" };
const DOC_TABS: readonly { value: ProjectDocumentType; label: string }[] = [
  { value: "QUOTATION", label: "Quotation" },
  { value: "BAST", label: "BAST" },
  { value: "INVOICE", label: "Invoice" },
];

export function DocumentOutContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const [activeType, setActiveType] = useState<ProjectDocumentType>("QUOTATION");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<DocumentSort>("newest");
  const [docToDelete, setDocToDelete] = useState<ProjectDocumentItem | null>(null);

  const projectQuery = useProjectDetailQuery(projectId);
  const project = projectQuery.data;
  const { canView, canMutate, isProjectReadOnly } = resolveProjectDocumentPermissions(role, project);
  const docsQuery = useProjectDocumentsQuery(projectId, undefined, { enabled: canView });
  const deleteMutation = useDeleteProjectDocumentMutation(projectId, () => setDocToDelete(null));
  const { uploadFiles, isUploading } = useProjectDocumentUpload(projectId);

  const allDocs = useMemo(() => docsQuery.data ?? [], [docsQuery.data]);
  const countsByType = useMemo(
    () => ({
      QUOTATION: allDocs.filter((doc) => doc.type === "QUOTATION").length,
      BAST: allDocs.filter((doc) => doc.type === "BAST").length,
      INVOICE: allDocs.filter((doc) => doc.type === "INVOICE").length,
    }),
    [allDocs],
  );
  const visibleDocs = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = allDocs.filter(
      (doc) => doc.type === activeType && (!query || doc.fileName.toLowerCase().includes(query)),
    );
    return filtered.sort((a, b) => {
      if (sortBy === "name") return a.fileName.localeCompare(b.fileName, "id");
      const aTime = a.uploadedAt ? new Date(a.uploadedAt).getTime() : 0;
      const bTime = b.uploadedAt ? new Date(b.uploadedAt).getTime() : 0;
      const diff = aTime - bTime;
      return sortBy === "oldest" ? diff : -diff;
    });
  }, [allDocs, activeType, search, sortBy]);

  if (!canView) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Dokumen keluar (Quotation, BAST, Invoice) hanya dapat diakses oleh Owner.
      </div>
    );
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    await uploadFiles(selected, activeType);
  };
  const activeLabel = getDocumentTypeLabel(activeType);
  const hasFilters = Boolean(search.trim() || sortBy !== "newest");
  const handleReset = () => { setSearch(""); setSortBy("newest"); };
  const uploadControl = (
    <label className={cn(buttonVariants({ variant: "default" }), "w-full cursor-pointer gap-1.5 text-xs focus-within:ring-2 focus-within:ring-ring sm:w-auto")}>
      {isUploading ? <><Loader2 className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none" /> Mengunggah…</> : <><Upload className="size-3.5" /> Unggah {activeLabel}</>}
      <Input type="file" multiple accept={PROJECT_DOCUMENT_ACCEPT} onChange={handleFileChange} disabled={isUploading} className="sr-only" />
    </label>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        kicker={project ? `${project.code} · ${project.name}` : undefined}
        title="Document Out"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Document Out"
            description={
              isProjectReadOnly
                ? "Proyek berada di Archive sehingga dokumen keluar bersifat baca saja."
                : "Kelola dokumen Quotation, BAST, dan Invoice dalam format PDF, Word, atau Excel (maks. 5 MB/file)."
            }
          />
        }
        action={canMutate ? uploadControl : undefined}
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <UnderlineTabsBar
          ariaLabel="Kategori dokumen keluar"
          activeValue={activeType}
          onChange={setActiveType}
          items={DOC_TABS.map((t) => ({ ...t, count: docsQuery.data ? countsByType[t.value] : undefined }))}
          rightSlot={`${visibleDocs.length} file ${activeLabel}`}
        />

        {countsByType[activeType] > 0 && (
          <div className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Cari nama file ${activeLabel}…`}
                className="h-10 pl-8 text-xs sm:h-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-full sm:w-38">
                <Select value={sortBy} onValueChange={(val: string | null) => setSortBy((val as DocumentSort) ?? "newest")}>
                  <SelectTrigger aria-label="Urutkan dokumen" className="h-10 text-xs sm:h-9">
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
        )}

        <AsyncStateView
          bare
          isLoading={docsQuery.isLoading}
          isError={docsQuery.isError}
          error={docsQuery.error}
          data={docsQuery.data ? visibleDocs : undefined}
          isEmpty={(items) => items.length === 0}
          onRetry={() => docsQuery.refetch()}
          emptyTitle={hasFilters ? `Tidak ada file ${activeLabel} yang cocok` : `Belum ada file ${activeLabel}`}
          emptyDescription={
            hasFilters
              ? "Coba ubah kata kunci pencarian atau reset filter."
              : canMutate
                ? `Unggah satu atau beberapa file ${activeLabel} (PDF, Word, atau Excel maks. 5 MB/file).`
                : `Kategori ${activeLabel} belum memiliki file.`
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : canMutate ? (
              uploadControl
            ) : undefined
          }
        >
          {(items) => (
            <DocumentOutList
              key={`${activeType}-${sortBy}-${search}`}
              items={items}
              canMutate={canMutate}
              onDelete={setDocToDelete}
            />
          )}
        </AsyncStateView>
      </section>

      {canMutate && (
        <ConfirmDeleteDocumentDialog
          targetDocument={docToDelete}
          onClose={() => setDocToDelete(null)}
          onConfirm={(id) => deleteMutation.mutate(id)}
          isDeleting={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
