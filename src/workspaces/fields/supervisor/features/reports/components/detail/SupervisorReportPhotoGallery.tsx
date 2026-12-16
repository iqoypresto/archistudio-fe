"use client";
import { useState } from "react";
import { Image as ImageIcon, ZoomIn } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { formatTimeInTimezone } from "@/shared/lib/formatters";
import type { DailyReportPhotoDto } from "../../types/report.types";
import { ReportPhotoPreviewDialog } from "./ReportPhotoPreviewDialog";

function PhotoTile({ photo, index, timeZone, onOpen }: { photo: DailyReportPhotoDto; index: number; timeZone: string; onOpen: () => void }) {
  const time = photo.uploadedAt ? formatTimeInTimezone(photo.uploadedAt, timeZone) : null;
  return <div className="spv-detail-photo-tile">
    <Button type="button" variant="ghost" onClick={onOpen} aria-label={`Buka pratinjau foto ${index + 1}`} className="spv-detail-photo-button">
      <StoredFileImage contentPath={photo.contentPath} alt={photo.caption?.trim() || `Foto ${index + 1}`} variant="thumb" className="spv-detail-photo-image" fallbackClassName="spv-detail-photo-image" />
      <span className="spv-detail-photo-zoom" aria-hidden="true"><ZoomIn /></span>
      <span className="spv-detail-photo-label">Foto {index + 1}{time ? ` · ${time}` : ""}</span>
    </Button>
    {photo.caption?.trim() && <p className="spv-detail-photo-caption">{photo.caption}</p>}
  </div>;
}
export function SupervisorReportPhotoGallery({ photos, timeZone }: { photos: DailyReportPhotoDto[]; timeZone: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const compact = photos.length > 3;
  const preview = compact ? photos.slice(0, 2) : photos;
  return <section className="spv-detail-gallery" aria-label="Dokumentasi foto laporan">
    <div className="spv-detail-gallery-heading"><h2>Dokumentasi Foto</h2>
      {compact ? <Button type="button" variant="ghost" onClick={() => setActiveIndex(0)} aria-label={`Lihat semua ${photos.length} foto`}>Lihat Semua ({photos.length})</Button>
        : <span>{photos.length} Foto</span>}
    </div>
    {photos.length ? <div className="spv-detail-photo-grid" data-compact={compact}>
      {preview.map((photo, index) => <PhotoTile key={photo.id} photo={photo} index={index} timeZone={timeZone} onOpen={() => setActiveIndex(index)} />)}
      {compact && <Button type="button" variant="ghost" className="spv-detail-photo-more" onClick={() => setActiveIndex(2)} aria-label={`Lihat ${photos.length - 2} foto lainnya`}>
        <StoredFileImage contentPath={photos[2]!.contentPath} alt="" variant="thumb" className="spv-detail-photo-image" fallbackClassName="spv-detail-photo-image" />
        <span><strong>+{photos.length - 2} Foto</strong><span>Lihat Semua ({photos.length})</span></span>
      </Button>}
    </div> : <p className="spv-detail-no-photos"><ImageIcon aria-hidden="true" />Belum ada foto dokumentasi untuk laporan ini.</p>}
    <ReportPhotoPreviewDialog photos={photos} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />
  </section>;
}
