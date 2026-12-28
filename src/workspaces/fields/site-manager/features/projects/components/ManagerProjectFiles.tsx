"use client";
import { useState } from "react";
import { FileImage, FileText, Search } from "lucide-react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Button } from "@/shared/components/ui/button";
import { ManagerFilePreview } from "@/workspaces/fields/site-manager/shell/ManagerFilePreview";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { useManagerProjectFiles } from "../hooks/manager-project.hooks";

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
  }
  return `${Math.ceil(bytes / 1024)} KB`;
}

export function ManagerProjectFiles({ projectId, kind }: { projectId: string; kind: "drawings" | "comms" }) {
  const [direction, setDirection] = useState<"INBOUND" | "OUTBOUND">("INBOUND");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null);
  const query = useManagerProjectFiles(projectId, kind, direction, search);

  return (
    <section className="manager-project-files">
      <h2 className="sr-only">{kind === "drawings" ? "Drawing aktif" : "Dokumen Comms"}</h2>
      {kind === "comms" && (
        <Tabs value={direction} onValueChange={v => { setDirection(v === "OUTBOUND" ? "OUTBOUND" : "INBOUND"); setSearch(""); }}>
          <TabsList className="manager-project-comms-tabs grid w-full grid-cols-2">
            <TabsTrigger value="INBOUND">Comms In</TabsTrigger>
            <TabsTrigger value="OUTBOUND">Comms Out</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <div className="manager-project-search">
        <Search aria-hidden />
        <Input aria-label="Cari dokumen" placeholder="Cari nama dokumen…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <ManagerAsyncStateView
        skeleton="files"
        isPlaceholderData={query.isPlaceholderData}
        isFetching={query.isFetching}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data}
        isEmpty={items => !items.length}
        onRetry={() => void query.refetch()}
        emptyTitle="Dokumen tidak ditemukan"
        emptyDescription="Coba kata kunci lain atau periksa kembali nanti."
      >
        {items => (
          <div className="manager-project-files-list">
            {items.map(item => {
              const isImage = /\.(jpe?g|png|webp)$/i.test(item.fileName);
              const Icon = isImage ? FileImage : FileText;
              return (
                <article key={item.id} className="manager-project-file-card">
                  <span aria-hidden className={`manager-project-file-icon ${isImage ? "is-image" : "is-doc"}`}>
                    <Icon />
                  </span>
                  <div className="manager-project-file-copy">
                    <h3>{item.fileName}</h3>
                    <p>{formatFileSize(item.sizeBytes)}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="manager-project-file-open"
                    aria-label="Buka dokumen"
                    onClick={() => openProjectFile(item, setPreview)}
                  >
                    Buka
                  </Button>
                </article>
              );
            })}
          </div>
        )}
      </ManagerAsyncStateView>
      <ManagerFilePreview file={preview} onClose={() => setPreview(null)} />
    </section>
  );
}
