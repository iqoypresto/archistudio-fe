"use client";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";

import { useState } from "react";
import { Search } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { ErrorState } from "@/shared/components/ui/ErrorState";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { ProjectFileCard } from "@/shared/components/files/ProjectFileCard";
import { SupervisorFilePreview } from "@/workspaces/fields/supervisor/components/SupervisorFilePreview";
import { useProjectCommsQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/comms.hooks";
import { useProjectDetailQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/project.hooks";
import { isCommsAllowedRole } from "@/shared/lib/comms-role";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import { useAuthStore } from "@/core/auth/auth.store";
import type { CommsDirection, CommsEntryItem } from "@/workspaces/fields/supervisor/features/projects/types/comms.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

export function SupervisorCommsList({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const canView = isCommsAllowedRole(role);
  const [direction, setDirection] = useState<CommsDirection>("INBOUND");
  const [search, setSearch] = useState("");
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const projectQuery = useProjectDetailQuery(projectId, "fields/supervisor");
  const commsQuery = useProjectCommsQuery(projectId, { direction, search, attachmentsOnly: true }, { enabled: canView }, "fields/supervisor");
  const files = (commsQuery.data ?? []).map(mapAttachment);
  const inbound = files;
  const outbound = files;
  const countLabel = commsQuery.isLoading ? "Memuat dokumen…" : `${files.length} file komunikasi`;

  if (!canView) return <ErrorState title="Comms tidak tersedia" description="Akun ini tidak memiliki akses ke komunikasi project." />;

  return (
    <div className="space-y-5 text-[var(--project-text-heading)]">
      <header className="space-y-1 px-1 pt-1">
        <h2 className="break-words spv-text-title font-bold tracking-tight text-[var(--project-text-heading)]">{projectQuery.data?.name ?? "Project"}</h2>
        <p className="spv-text-label font-normal text-[var(--project-text-secondary)] tabular-nums">{countLabel}</p>
      </header>
      {projectQuery.isError && <ErrorState description={projectQuery.error.message} onRetry={() => void projectQuery.refetch()} />}
      <Tabs value={direction} onValueChange={(value) => {
        if (value === "INBOUND" || value === "OUTBOUND") setDirection(value);
        setSearch("");
      }} className="gap-0">
        <TabsList aria-label="Arah komunikasi" variant="default"
          className="grid w-full grid-cols-2 gap-1 spv-radius-card border border-[var(--project-border)] bg-[var(--spv-popover)] p-1 group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="INBOUND" className="h-auto spv-touch min-w-0 spv-radius-control px-2 py-2 spv-text-body font-semibold text-[var(--project-text-secondary)] data-active:bg-[var(--project-action)] data-active:text-white data-active:shadow-sm focus-visible:ring-2 focus-visible:ring-[var(--project-action)] focus-visible:ring-offset-1">
            Comms In
          </TabsTrigger>
          <TabsTrigger value="OUTBOUND" className="h-auto spv-touch min-w-0 spv-radius-control px-2 py-2 spv-text-body font-semibold text-[var(--project-text-secondary)] data-active:bg-[var(--project-action)] data-active:text-white data-active:shadow-sm focus-visible:ring-2 focus-visible:ring-[var(--project-action)] focus-visible:ring-offset-1">
            Comms Out
          </TabsTrigger>
        </TabsList>
        <TabsContent value="INBOUND" className="pt-5">
          <DirectionPanel direction="INBOUND" files={inbound} isPlaceholderData={commsQuery.isPlaceholderData} isFetching={commsQuery.isFetching} isLoading={commsQuery.isLoading} isError={commsQuery.isError}
            error={commsQuery.error} search={search} onSearch={setSearch} onRetry={() => void commsQuery.refetch()}
            onOpen={(file) => openProjectFile(file, setPreviewFile)} />
        </TabsContent>
        <TabsContent value="OUTBOUND" className="pt-5">
          <DirectionPanel direction="OUTBOUND" files={outbound} isPlaceholderData={commsQuery.isPlaceholderData} isFetching={commsQuery.isFetching} isLoading={commsQuery.isLoading} isError={commsQuery.isError}
            error={commsQuery.error} search={search} onSearch={setSearch} onRetry={() => void commsQuery.refetch()}
            onOpen={(file) => openProjectFile(file, setPreviewFile)} />
        </TabsContent>
      </Tabs>
      <SupervisorFilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}

function DirectionPanel({ direction, files, isPlaceholderData, isFetching, isLoading, isError, error, search, onSearch, onRetry, onOpen }: {
  direction: CommsDirection; files: CommsFile[]; isPlaceholderData: boolean; isFetching: boolean; isLoading: boolean; isError: boolean; error: Error | null;
  search: string; onSearch: (value: string) => void; onRetry: () => void; onOpen: (file: ProjectFilePreviewItem) => void;
}) {
  const incoming = direction === "INBOUND";
  const filtered = files;
  const documents = `${filtered.length} dokumen ${incoming ? "masuk" : "keluar"}`;

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-[var(--project-action)]" aria-hidden="true" />
        <Input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Cari dokumen"
          aria-label={`Cari dokumen Comms ${incoming ? "In" : "Out"}`} className="h-14 spv-radius-card border-[var(--project-border)] bg-white pl-12 spv-text-body text-[var(--project-text-heading)] placeholder:text-[var(--project-text-secondary)] focus-visible:ring-[var(--project-action)]" />
      </label>
      <h3 className="spv-text-heading font-semibold">{documents}</h3>
      <AsyncStateView loadingFallback={<SupervisorContentSkeleton variant="files" />} isPlaceholderData={isPlaceholderData} isFetching={isFetching} isLoading={isLoading} isError={isError} error={error} data={isLoading ? undefined : filtered}
        isEmpty={(items) => items.length === 0} onRetry={onRetry}
        emptyTitle={search.trim() ? "Dokumen tidak ditemukan" : `Belum ada dokumen Comms ${incoming ? "In" : "Out"}`}
        emptyDescription={search.trim() ? "Coba kata kunci nama dokumen yang lain." : "Dokumen yang diunggah akan muncul di sini."}>
        {(items) => <div className="space-y-3">{items.map((file) => <ProjectFileCard key={file.id} file={file} onOpen={onOpen} />)}</div>}
      </AsyncStateView>
    </div>
  );
}

interface CommsFile extends ProjectFilePreviewItem { direction: CommsDirection }

function mapAttachment(entry: CommsEntryItem): CommsFile {
  return { id: entry.id, fileName: entry.attachmentName ?? entry.subject, mimeType: entry.attachmentMime ?? "application/octet-stream",
    sizeBytes: entry.attachmentBytes ?? 0, uploadedAt: entry.attachmentUploadedAt ?? entry.createdAt, contentPath: entry.attachmentContentPath ?? "",
    secondaryLabel: entry.createdBy?.name ? `Pengunggah: ${entry.createdBy.name}` : undefined, direction: entry.direction };
}
