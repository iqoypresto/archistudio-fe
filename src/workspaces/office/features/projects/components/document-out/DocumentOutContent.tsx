"use client";

import { useState, type ChangeEvent } from "react";
import { Loader2, Upload } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Input } from "@/shared/components/ui/input";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { UnderlineTabsBar } from "@/shared/components/ui/UnderlineTabsNav";
import { useDeleteProjectDocumentMutation, useProjectDocumentsQuery, useProjectDocumentUpload } from "@/workspaces/office/features/projects/hooks/project-document.hooks";
import { useProjectDetailQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import { getDocumentTypeLabel, PROJECT_DOCUMENT_ACCEPT, resolveProjectDocumentPermissions } from "@/workspaces/office/features/projects/schemas/project-document.validation";
import { useAuthStore } from "@/core/auth/auth.store";
import type { ProjectDocumentItem, ProjectDocumentType } from "@/workspaces/office/features/projects/types/project-document.types";
import { ProjectChildBackLink } from "@/workspaces/office/features/projects/components/ProjectChildBackLink";
import { ConfirmDeleteDocumentDialog } from "./ConfirmDeleteDocumentDialog";
import { DocumentOutList } from "./DocumentOutList";

const DOC_TABS: readonly { value: ProjectDocumentType; label: string }[] = [
  { value: "QUOTATION", label: "Quotation" },
  { value: "BAST", label: "BAST" },
  { value: "INVOICE", label: "Invoice" },
];

export function DocumentOutContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const [activeType, setActiveType] = useState<ProjectDocumentType>("QUOTATION");
  const [docToDelete, setDocToDelete] = useState<ProjectDocumentItem | null>(null);

  const projectQuery = useProjectDetailQuery(projectId);
  const project = projectQuery.data;
  const { canView, canMutate, isProjectReadOnly } = resolveProjectDocumentPermissions(
    role,
    project,
  );
  const docsQuery = useProjectDocumentsQuery(
    projectId,
    { type: activeType },
    { enabled: canView },
  );
  const deleteMutation = useDeleteProjectDocumentMutation(projectId, () => setDocToDelete(null));
  const { uploadFiles, isUploading } = useProjectDocumentUpload(projectId);

  if (!canView) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Halaman Document Out hanya dapat diakses oleh Owner.
      </div>
    );
  }

  const countsByType = docsQuery.data?.countsByType ?? { QUOTATION: 0, BAST: 0, INVOICE: 0 };
  const visibleDocs = docsQuery.data?.data ?? [];

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    await uploadFiles(selected, activeType);
  };
  const activeLabel = getDocumentTypeLabel(activeType);

  return (
    <div className="space-y-5">
      <ProjectChildBackLink projectId={projectId} />
      <PageHeader
        kicker={project ? `${project.code} · ${project.name}` : undefined}
        title="Document Out"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Document Out"
            description={
              isProjectReadOnly
                ? "Proyek berstatus Selesai sehingga dokumen keluar bersifat baca saja."
                : "Kelola dokumen Quotation, BAST, dan Invoice dalam format PDF, Word, atau Excel (maks. 5 MB/file)."
            }
          />
        }
        action={
          canMutate ? (
            <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-within:ring-2 focus-within:ring-ring sm:h-9 sm:w-auto">
              {isUploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" /> Mengunggah...
                </>
              ) : (
                <>
                  <Upload className="size-3.5" /> Unggah {activeLabel}
                </>
              )}
              <Input
                type="file"
                multiple
                accept={PROJECT_DOCUMENT_ACCEPT}
                onChange={handleFileChange}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
          ) : undefined
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <UnderlineTabsBar
          ariaLabel="Kategori dokumen keluar"
          activeValue={activeType}
          onChange={setActiveType}
          items={DOC_TABS.map((t) => ({
            ...t,
            count: docsQuery.data ? countsByType[t.value] : undefined,
          }))}
          rightSlot={`${visibleDocs.length} file ${activeLabel}`}
        />

        <AsyncStateView
          isLoading={docsQuery.isLoading}
          isError={docsQuery.isError}
          error={docsQuery.error}
          data={docsQuery.data ? visibleDocs : undefined}
          isEmpty={(items) => items.length === 0}
          onRetry={() => docsQuery.refetch()}
          emptyTitle={`Belum ada file ${activeLabel}`}
          emptyDescription={
            canMutate
              ? `Unggah satu atau beberapa file ${activeLabel} (PDF, Word, atau Excel maks. 5 MB/file).`
              : `Kategori ${activeLabel} belum memiliki file.`
          }
        >
          {(items) => (
            <DocumentOutList items={items} canMutate={canMutate} onDelete={setDocToDelete} />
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
