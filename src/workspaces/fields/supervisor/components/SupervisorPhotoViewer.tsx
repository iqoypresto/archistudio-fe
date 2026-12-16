"use client";

import { useEffect, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { SupervisorDialogContent } from "./SupervisorDialog";
import { SupervisorPhotoPreview, type SupervisorPhoto } from "./SupervisorPhotoPreview";

export function SupervisorPhotoViewer({ photos, activeIndex, onIndexChange, appearance = "light", footer }: {
  photos: SupervisorPhoto[];
  activeIndex: number | null;
  onIndexChange: (index: number | null) => void;
  appearance?: "light" | "dark";
  footer?: ReactNode;
}) {
  const photo = activeIndex === null ? null : photos[activeIndex];
  function move(direction: number) {
    if (activeIndex !== null) onIndexChange((activeIndex + direction + photos.length) % photos.length);
  }
  useEffect(() => {
    if (!photo || photos.length < 2) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      onIndexChange(((activeIndex ?? 0) + (event.key === "ArrowLeft" ? -1 : 1) + photos.length) % photos.length);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [activeIndex, photo, photos.length, onIndexChange]);
  return <Dialog open={Boolean(photo)} onOpenChange={open => { if (!open) onIndexChange(null); }}>
    <SupervisorDialogContent showCloseButton={false} className={`flex h-[min(90dvh,52rem)] max-w-[calc(100%-1.5rem)] flex-col gap-3 p-4 sm:max-w-3xl ${appearance === "dark" ? "spv-expense-viewer" : ""}`}>
      <DialogHeader className="flex-row items-center justify-between gap-2 pr-0">
        <div><DialogTitle>Pratinjau Foto</DialogTitle><DialogDescription>{(activeIndex ?? 0) + 1} dari {photos.length} foto</DialogDescription></div>
        <DialogClose render={<Button type="button" variant="ghost" size="icon" aria-label="Tutup pratinjau foto" />}><X className="size-5" /></DialogClose>
      </DialogHeader>
      {photo && <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden spv-radius-control bg-[var(--project-illustration-paper)]">
        <SupervisorPhotoPreview key={photo.id} photo={photo} alt={photo.caption?.trim() || `Foto ${(activeIndex ?? 0) + 1}`} />
      </div>}
      {photo?.caption && <p className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words spv-text-body ">{photo.caption}</p>}
      {footer}
      {photos.length > 1 && <div className="spv-photo-viewer-navigation flex shrink-0 justify-between gap-3">
        <Button type="button" variant="outline" className="min-w-0 flex-1" aria-label="Foto sebelumnya" onClick={() => move(-1)}><ChevronLeft className="size-4" /> Sebelumnya</Button>
        <Button type="button" variant="outline" className="min-w-0 flex-1" aria-label="Foto berikutnya" onClick={() => move(1)}>Berikutnya <ChevronRight className="size-4" /></Button>
      </div>}
    </SupervisorDialogContent>
  </Dialog>;
}
