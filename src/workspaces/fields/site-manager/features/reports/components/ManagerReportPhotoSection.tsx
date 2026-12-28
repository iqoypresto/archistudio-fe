"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { ManagerPhotoViewer } from "../../../shell/ManagerPhotoViewer";

interface Photo {
  storedFileId: string;
  contentPath: string;
  caption: string | null;
  uploadedAt?: string | null;
  storedFile?: { fileName: string; mimeType: string; sizeBytes: number };
}

export function ManagerReportPhotoSection({
  photos,
  viewerTitle = "Dokumentasi Laporan",
  viewerSubtitle,
}: {
  photos: Photo[];
  viewerTitle?: string;
  viewerSubtitle?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  function photograph(photo: Photo, index: number, featured = false) {
    return (
      <figure key={photo.storedFileId} className={featured ? "manager-record-photo-featured" : ""}>
        <Button type="button" variant="ghost" className="manager-record-photo" aria-label={`Buka foto ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`} onClick={() => setActiveIndex(index)}>
          <StoredFileImage contentPath={photo.contentPath} alt={photo.caption || `Dokumentasi ${index + 1}`} variant={featured ? "full" : "thumb"} eager={featured} className="manager-record-photo-image" />
        </Button>
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
    );
  }

  return (
    <section className="manager-record-section manager-record-documentation manager-record-card" aria-labelledby="manager-record-photos-title">
      <div className="manager-record-section-heading">
        <h2 id="manager-record-photos-title" className="manager-record-heading-badge">
          <span>Dokumentasi</span>
          <span className="manager-record-count-badge">{photos.length}</span>
        </h2>
      </div>
      {photos[0] ? (
        <>
          {photograph(photos[0], 0, true)}
          {photos.length > 1 && (
            <div className="manager-record-photo-grid">
              {(expanded ? photos.slice(1) : photos.slice(1, 3)).map((photo, index) => photograph(photo, index + 1))}
              {!expanded && photos.length > 3 && (
                <Button type="button" variant="outline" className="manager-record-photo-more" onClick={() => setExpanded(true)}>
                  <strong>+{photos.length - 3}</strong><span>Lihat semua ({photos.length})</span>
                </Button>
              )}
            </div>
          )}
          {expanded && photos.length > 3 && (
            <Button type="button" variant="ghost" className="manager-record-photo-open" onClick={() => setExpanded(false)}>Tampilkan lebih sedikit</Button>
          )}
        </>
      ) : (
        <p className="manager-record-empty">Tidak ada foto dokumentasi.</p>
      )}
      <ManagerPhotoViewer
        photos={photos.map((photo) => ({
          id: photo.storedFileId,
          contentPath: photo.contentPath,
          caption: photo.caption,
          fileName: photo.storedFile?.fileName,
        }))}
        activeIndex={activeIndex}
        onIndexChange={setActiveIndex}
        title={viewerTitle}
        subtitle={viewerSubtitle}
      />
    </section>
  );
}
