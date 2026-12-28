"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { fileApi } from "@/core/api/file.api";
import { getAuthGeneration } from "@/core/auth/auth-lifecycle";
import { Button } from "@/shared/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { ManagerDialog, ManagerDialogContent } from "./ManagerDialog";
import { closeManagerOverlayBeforeNavigation } from "./use-manager-overlay-back";

export interface ManagerPhotoItem {
  id: string;
  contentPath: string;
  caption?: string | null;
  fileName?: string | null;
}

function photoExtension(mimeType: string): string {
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("webp")) return "webp";
  return "jpg";
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ManagerPhotoViewer({
  photos,
  activeIndex,
  onIndexChange,
  title = "Dokumentasi Laporan",
  subtitle,
  downloadPrefix = "dokumentasi",
}: {
  photos: ManagerPhotoItem[];
  activeIndex: number | null;
  onIndexChange: (index: number | null) => void;
  title?: string;
  subtitle?: string;
  downloadPrefix?: string;
}) {
  const [downloading, setDownloading] = useState(false);
  const photo = activeIndex !== null ? photos[activeIndex] : undefined;
  const move = (delta: number) => {
    if (activeIndex !== null) onIndexChange(activeIndex + delta);
  };

  async function downloadAll() {
    if (!photos.length || downloading) return;
    setDownloading(true);
    const generation = getAuthGeneration();
    try {
      for (let index = 0; index < photos.length; index += 1) {
        const current = photos[index]!;
        const entry = await fileApi.getCachedEntry(current.contentPath, "full");
        if (generation !== getAuthGeneration()) return;
        const fallback = `${downloadPrefix}-${index + 1}.${photoExtension(entry.blob.type)}`;
        triggerDownload(entry.blob, current.fileName || fallback);
        if (photos.length > 1 && index < photos.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }
    } catch (error) {
      if (generation === getAuthGeneration()) {
        toast.error(error instanceof Error ? error.message : "Unduh foto gagal. Coba kembali.");
      }
    } finally {
      if (generation === getAuthGeneration()) setDownloading(false);
    }
  }

  return (
    <ManagerDialog open={Boolean(photo)} onOpenChange={(open) => { if (!open) void closeManagerOverlayBeforeNavigation().then(() => onIndexChange(null)); }}>
      <ManagerDialogContent className="manager-photo-viewer">
        {photo && activeIndex !== null && (
          <>
            <DialogHeader className="manager-photo-viewer-header">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription className={subtitle ? "" : "sr-only"}>{subtitle || `Pratinjau ${title}`}</DialogDescription>
            </DialogHeader>
            <div className="manager-photo-viewer-meta">
              <p aria-live="polite">Foto {activeIndex + 1} dari {photos.length}</p>
              <Button type="button" variant="outline" className="manager-photo-viewer-download" disabled={downloading} aria-label={photos.length > 1 ? `Unduh semua ${photos.length} foto` : "Unduh foto"} onClick={() => void downloadAll()}>
                <Download aria-hidden />
                {downloading ? <span>Mengunduh…</span> : photos.length > 1 ? <><span>Unduh Semua</span><span className="manager-photo-viewer-badge">{photos.length}</span></> : <span>Unduh</span>}
              </Button>
            </div>
            <PhotoStage
              key={photo.id}
              path={photo.contentPath}
              alt={photo.caption || `Dokumentasi foto ${activeIndex + 1}`}
              onPrevious={activeIndex > 0 ? () => move(-1) : undefined}
              onNext={activeIndex < photos.length - 1 ? () => move(1) : undefined}
            />
            <div className="manager-photo-viewer-footer">
              <div className="manager-photo-viewer-controls">
                <Button variant="outline" disabled={activeIndex === 0} onClick={() => move(-1)}><ArrowLeft aria-hidden />Foto sebelumnya</Button>
                <Button variant="outline" disabled={activeIndex >= photos.length - 1} onClick={() => move(1)}>Foto berikutnya<ArrowRight aria-hidden /></Button>
              </div>
              {photo.caption && <p className="manager-photo-viewer-caption">{photo.caption}</p>}
            </div>
          </>
        )}
      </ManagerDialogContent>
    </ManagerDialog>
  );
}

function PhotoStage({ path, alt, onPrevious, onNext }: { path: string; alt: string; onPrevious?: () => void; onNext?: () => void }) {
  const [zoom, setZoom] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  return (
    <div
      className={`manager-photo-viewer-stage ${zoom ? "is-zoomed" : ""}`}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = point && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchEnd={(event) => {
        const point = event.changedTouches[0];
        if (!zoom && point && touch.current) {
          const dx = point.clientX - touch.current.x;
          const dy = point.clientY - touch.current.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            if (dx > 0) onPrevious?.(); else onNext?.();
          }
        }
        touch.current = null;
      }}
    >
      <StoredFileImage contentPath={path} variant="full" eager alt={alt} className="manager-photo-viewer-image" />
      <Button className="manager-photo-viewer-zoom" variant="outline" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        {zoom ? <Minus aria-hidden /> : <Plus aria-hidden />}{zoom ? "Kecilkan" : "Perbesar foto"}
      </Button>
    </div>
  );
}
