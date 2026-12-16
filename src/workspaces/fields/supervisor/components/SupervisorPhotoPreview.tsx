"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { useStoredFileUrl } from "@/shared/components/files/use-stored-file-url";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";

export interface SupervisorPhoto {
  id: string;
  caption?: string | null;
  contentPath?: string | null;
  previewUrl?: string | null;
  pendingMessage?: string;
}

export function SupervisorPhotoPreview({ photo, alt }: { photo: SupervisorPhoto; alt: string }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const local = photo.previewUrl && !failedSources.includes(photo.previewUrl) ? photo.previewUrl : null;
  const remote = useStoredFileUrl(local ? null : photo.contentPath, { enabled: !local });
  const src = local || remote.src;
  if (src && !failedSources.includes(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="max-h-full max-w-full object-contain" onError={() => setFailedSources(current => [...current, src])} />;
  }
  if (remote.isLoading && !src) return <Skeleton className="h-full min-h-48 w-full spv-radius-control bg-[var(--project-skeleton)]" />;
  return <div role="status" className="flex flex-col items-center gap-3 p-5 text-center text-text-secondary">
    <ImageOff className="size-8" />
    <p>{!photo.contentPath && photo.pendingMessage ? photo.pendingMessage : photo.contentPath || src ? "Foto belum dapat ditampilkan." : "Pratinjau foto belum tersedia."}</p>
    {photo.contentPath && <Button type="button" variant="outline" onClick={() => { setFailedSources(current => current.filter(value => value !== remote.src)); remote.refetch(); }}>Coba lagi</Button>}
  </div>;
}
