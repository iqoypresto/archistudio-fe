"use client";

import { useState } from "react";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import type { SiteManagerReportPhoto } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";

function toPreviewItem(photo: SiteManagerReportPhoto, index: number): ProjectFilePreviewItem {
  const fallbackName = photo.caption || `Foto dokumentasi ${index + 1}`;
  return {
    id: photo.storedFileId,
    contentPath: photo.contentPath,
    fileName: photo.storedFile?.fileName ?? fallbackName,
    mimeType: photo.storedFile?.mimeType ?? "image/jpeg",
    sizeBytes: photo.storedFile?.sizeBytes ?? 0,
    uploadedAt: photo.uploadedAt ?? null,
  };
}

export function OfficeSiteManagerReportPhotos({
  photos,
}: {
  photos: SiteManagerReportPhoto[];
}) {
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);

  return (
    <>
      <section
        aria-label="Foto laporan"
        className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-text-primary">
            Foto Dokumentasi ({photos.length})
          </h3>
          {photos.length > 0 && (
            <span className="text-xs text-text-muted">Ketuk foto untuk melihat resolusi penuh</span>
          )}
        </div>

        {photos.length === 0 ? (
          <p className="py-4 text-center text-xs text-text-muted">
            Tidak ada foto dokumentasi pada laporan ini.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, index) => {
              const altText = photo.caption || `Foto dokumentasi ${index + 1}`;
              return (
                <figure
                  key={photo.storedFileId}
                  className="overflow-hidden rounded-lg border border-border bg-canvas/40"
                >
                  <button
                    type="button"
                    aria-label={`Buka pratinjau ${altText}`}
                    onClick={() => setPreviewFile(toPreviewItem(photo, index))}
                    className="group block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <StoredFileImage
                      contentPath={photo.contentPath}
                      alt={altText}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      variant="thumb"
                    />
                  </button>
                  {photo.caption && (
                    <figcaption className="border-t border-border p-3 text-xs text-text-secondary">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              );
            })}
          </div>
        )}
      </section>

      <ProjectFilePreviewDialog
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        showImageRetry
      />
    </>
  );
}
