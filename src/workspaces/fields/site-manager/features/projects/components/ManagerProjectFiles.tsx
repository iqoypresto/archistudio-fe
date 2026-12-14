"use client";
import { useState } from "react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Button } from "@/shared/components/ui/button";
import { ManagerFilePreview } from "@/workspaces/fields/site-manager/shell/ManagerFilePreview";
import { openProjectFile } from "@/shared/components/files/project-file.utils";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { useManagerProjectFiles } from "../hooks/manager-project.hooks";
export function ManagerProjectFiles({ projectId, kind }: { projectId: string; kind: "drawings" | "comms" }) {
  const [direction, setDirection] = useState<"INBOUND" | "OUTBOUND">("INBOUND"); const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null);
  const query = useManagerProjectFiles(projectId, kind, direction, search);
  return <section className="space-y-4"><h2 className="text-lg font-semibold">{kind === "drawings" ? "Drawing aktif" : "Dokumen Comms"}</h2>
    {kind === "comms" && <Tabs value={direction} onValueChange={v => { setDirection(v === "OUTBOUND" ? "OUTBOUND" : "INBOUND"); setSearch(""); }}><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="INBOUND">Comms In</TabsTrigger><TabsTrigger value="OUTBOUND">Comms Out</TabsTrigger></TabsList></Tabs>}
    <Input aria-label="Cari dokumen" placeholder="Cari nama dokumen…" value={search} onChange={e => setSearch(e.target.value)} />
    <ManagerAsyncStateView skeleton="files" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} isEmpty={items => !items.length} onRetry={() => void query.refetch()} emptyTitle="Dokumen tidak ditemukan">
      {items => <div className="space-y-3">{items.map(item => <article key={item.id} className="space-y-2 rounded-xl border bg-surface p-4"><h3 className="break-words font-semibold">{item.fileName}</h3><p className="text-sm">{Math.ceil(item.sizeBytes / 1024)} KB</p><Button onClick={() => openProjectFile(item, setPreview)}>Buka dokumen</Button></article>)}</div>}
    </ManagerAsyncStateView><ManagerFilePreview file={preview} onClose={() => setPreview(null)} />
  </section>;
}
