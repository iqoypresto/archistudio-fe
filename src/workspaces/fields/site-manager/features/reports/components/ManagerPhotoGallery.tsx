"use client";
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { ManagerFilePreview } from "@/workspaces/fields/site-manager/shell/ManagerFilePreview";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
interface Photo { storedFileId: string; contentPath: string; caption: string | null; fileName?: string; contentType?: string; fileSizeBytes?: number; storedFile?: { fileName: string; mimeType: string; sizeBytes: number } }
export function ManagerPhotoGallery({ photos }: { photos: Photo[] }) {
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null);
  return <section className="space-y-3 rounded-xl border bg-surface p-4"><h3 className="font-semibold">Foto dokumentasi ({photos.length})</h3><div className="grid grid-cols-2 gap-3">
    {photos.map((photo, i) => <figure key={photo.storedFileId} className="min-w-0 overflow-hidden rounded-lg border"><Button variant="ghost" className="h-auto w-full p-0" aria-label={`Buka foto ${i + 1}: ${photo.caption ?? "Dokumentasi"}`} onClick={() => setPreview({ id: photo.storedFileId,
      contentPath: photo.contentPath, fileName: photo.storedFile?.fileName ?? photo.fileName ?? `Foto ${i + 1}`, mimeType: photo.storedFile?.mimeType ?? photo.contentType ?? "image/jpeg",
      sizeBytes: photo.storedFile?.sizeBytes ?? photo.fileSizeBytes ?? 0, uploadedAt: null })}><StoredFileImage contentPath={photo.contentPath} alt={photo.caption ?? "Dokumentasi"} variant="thumb" className="aspect-[4/3] w-full object-cover" /></Button><figcaption className="break-words p-2 text-sm">{photo.caption}</figcaption></figure>)}
  </div><ManagerFilePreview file={preview} onClose={() => setPreview(null)} /></section>;
}
