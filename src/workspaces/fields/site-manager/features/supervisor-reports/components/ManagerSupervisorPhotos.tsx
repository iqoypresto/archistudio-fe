"use client";
import { useState } from "react";
import { ImageIcon, ZoomIn } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { ManagerFilePreview } from "../../../shell/ManagerFilePreview";
import type { DailyReportDetail } from "../types/sm-supervisor-report.types";
export function ManagerSupervisorPhotos({ photos }: { photos: DailyReportDetail["photos"] }) {
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null);
  function open(photo: DailyReportDetail["photos"][number], index: number) {
    setPreview({ id: photo.storedFileId, contentPath: photo.contentPath, fileName: `Dokumentasi ${index + 1}`, mimeType: "image/jpeg", sizeBytes: 0, uploadedAt: photo.uploadedAt });
  }
  return <Card className="manager-spv-detail-card"><CardContent>
    <div className="manager-spv-detail-photo-heading"><h2 className="manager-spv-detail-section-title"><ImageIcon aria-hidden />Dokumentasi foto</h2><span>{photos.length} foto</span></div>
    {photos.length ? <div className="manager-spv-detail-photos">{photos.map((photo, index) => <figure key={photo.storedFileId}>
      <Button type="button" variant="ghost" className="manager-spv-detail-photo-thumb" aria-label={`Buka dokumentasi ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`} onClick={() => open(photo, index)}><StoredFileImage contentPath={photo.contentPath} variant="thumb" alt={photo.caption || `Dokumentasi lapangan ${index + 1}`} className="manager-spv-detail-photo-image" /></Button>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
      <Button type="button" variant="ghost" className="manager-spv-detail-photo-open" aria-label={`Lihat ukuran penuh dokumentasi ${index + 1}`} onClick={() => open(photo, index)}><ZoomIn aria-hidden />Ukuran penuh</Button>
    </figure>)}</div> : <p className="manager-spv-detail-empty-photos">Laporan ini tidak menyertakan foto dokumentasi.</p>}
    <ManagerFilePreview file={preview} onClose={() => setPreview(null)} />
  </CardContent></Card>;
}
