"use client";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";

import { useState } from "react";
import { Search } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Input } from "@/shared/components/ui/input";
import { ProjectFileCard } from "@/shared/components/files/ProjectFileCard";
import { SupervisorFilePreview } from "@/workspaces/fields/supervisor/components/SupervisorFilePreview";
import { useProjectDrawingsQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/drawing.hooks";
import { useProjectDetailQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/project.hooks";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import type { DrawingItem } from "@/workspaces/fields/supervisor/features/projects/types/drawing.types";

export function SupervisorDrawingList({ projectId }: { projectId: string }) {
  const [search, setSearch] = useState("");
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const projectQuery = useProjectDetailQuery(projectId, "fields/supervisor");
  const drawingsQuery = useProjectDrawingsQuery(projectId, { search, archiveStatus: "ACTIVE" }, undefined, "fields/supervisor");
  const files = (drawingsQuery.data ?? []).map(mapDrawing);
  const filteredFiles = files;

  return (
    <div className="space-y-5 text-[var(--project-text-heading)]">
      <header className="space-y-1 px-1 pt-1">
        <h2 className="break-words spv-text-title font-bold tracking-tight text-[var(--project-text-heading)]">{projectQuery.data?.name ?? "Project"}</h2>
        <p className="spv-text-label font-normal text-[var(--project-text-secondary)] tabular-nums">
          {drawingsQuery.isLoading ? "Memuat gambar…" : `${files.length} file gambar`}
        </p>
      </header>
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-[var(--project-action)]" aria-hidden="true" />
        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama file"
          aria-label="Cari nama file gambar" className="h-14 spv-radius-card border-[var(--project-border)] bg-white pl-12 spv-text-body text-[var(--project-text-heading)] placeholder:text-[var(--project-text-secondary)] focus-visible:ring-[var(--project-action)]" />
      </label>
      <AsyncStateView loadingFallback={<SupervisorContentSkeleton variant="files" />} isPlaceholderData={drawingsQuery.isPlaceholderData} isFetching={drawingsQuery.isFetching} isLoading={drawingsQuery.isLoading} isError={drawingsQuery.isError} error={drawingsQuery.error}
        data={drawingsQuery.data === undefined ? undefined : filteredFiles} isEmpty={(items) => items.length === 0} onRetry={() => void drawingsQuery.refetch()}
        emptyTitle={search.trim() ? "File tidak ditemukan" : "Belum ada gambar di project ini"}
        emptyDescription={search.trim() ? "Coba kata kunci nama file yang lain." : "Gambar project yang tersedia akan muncul di sini."}>
        {(items) => <div className="space-y-3">{items.map((file) => <ProjectFileCard key={file.id} file={file}
          onOpen={(item) => openProjectFile(item, setPreviewFile)} />)}</div>}
      </AsyncStateView>
      <SupervisorFilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}

function mapDrawing(item: DrawingItem): ProjectFilePreviewItem {
  return { id: item.id, fileName: item.fileName, mimeType: item.mimeType, sizeBytes: item.sizeBytes,
    uploadedAt: item.uploadedAt, contentPath: item.contentPath };
}
