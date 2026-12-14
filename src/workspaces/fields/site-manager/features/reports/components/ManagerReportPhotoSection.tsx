"use client";

import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { ManagerFilePreview } from "../../../shell/ManagerFilePreview";

interface Photo {
  storedFileId: string;
  contentPath: string;
  caption: string | null;
  uploadedAt?: string | null;
  storedFile?: { fileName: string; mimeType: string; sizeBytes: number };
}

export function ManagerReportPhotoSection({ photos }: { photos: Photo[] }) {
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null);
  function open(photo: Photo, index: number) {
    setPreview({ id: photo.storedFileId, contentPath: photo.contentPath,
      fileName: photo.storedFile?.fileName ?? `Dokumentasi ${index + 1}`,
      mimeType: photo.storedFile?.mimeType ?? "image/jpeg",
      sizeBytes: photo.storedFile?.sizeBytes ?? 0, uploadedAt: photo.uploadedAt ?? null });
  }
  function photograph(photo: Photo, index: number, featured = false) {
    return <figure key={photo.storedFileId} className={featured ? "manager-record-photo-featured" : ""}>
      <Button type="button" variant="ghost" className="manager-record-photo" aria-label={`Buka foto ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`} onClick={() => open(photo, index)}>
        <StoredFileImage contentPath={photo.contentPath} alt={photo.caption || `Dokumentasi ${index + 1}`} variant={featured ? "full" : "thumb"} eager={featured} className="manager-record-photo-image" />
      </Button>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>;
  }
  return <section className="manager-record-section manager-record-documentation" aria-labelledby="manager-record-photos-title">
    <div className="manager-record-section-heading"><div><h2 id="manager-record-photos-title">Dokumentasi</h2><span>{photos.length} foto</span></div>
      {photos[0] && <Button type="button" variant="ghost" className="manager-record-photo-open" onClick={() => open(photos[0], 0)}><ZoomIn aria-hidden />Ukuran penuh</Button>}
    </div>
    {photos[0] ? <>
      {photograph(photos[0], 0, true)}
      {photos.length > 1 && <div className="manager-record-photo-grid">
        {(expanded ? photos.slice(1) : photos.slice(1, 3)).map((photo, index) => photograph(photo, index + 1))}
        {!expanded && photos.length > 3 && <Button type="button" variant="outline" className="manager-record-photo-more" onClick={() => setExpanded(true)}><strong>+{photos.length - 3}</strong><span>Lihat semua ({photos.length})</span></Button>}
      </div>}
      {expanded && photos.length > 3 && <Button type="button" variant="ghost" className="manager-record-photo-open" onClick={() => setExpanded(false)}>Tampilkan lebih sedikit</Button>}
    </> : <p className="manager-record-empty">Tidak ada foto dokumentasi.</p>}
    <ManagerFilePreview file={preview} onClose={() => setPreview(null)} />
  </section>;
}
