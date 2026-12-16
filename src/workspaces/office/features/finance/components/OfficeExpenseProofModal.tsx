"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, Maximize, Minus, Plus, X } from "lucide-react";
import { fileApi } from "@/core/api/file.api";
import { ImageDocumentCanvas } from "@/shared/components/files/ImageDocumentCanvas";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/shared/components/ui/dialog";
import {
  extractExpenseProofPhotos,
  formatFinanceDate,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type { ExpenseItem } from "@/workspaces/office/features/finance/types/expense.types";

export interface OfficeExpenseProofModalProps {
  item: ExpenseItem | null;
  onClose: () => void;
}

export function OfficeExpenseProofModal({ item, onClose }: OfficeExpenseProofModalProps) {
  const [navState, setNavState] = useState<{ itemId: string; index: number }>({ itemId: "", index: 0 });
  const [zoomState, setZoomState] = useState<{ fileId: string; zoom: number }>({ fileId: "", zoom: 1 });

  const photos = item ? extractExpenseProofPhotos(item) : [];
  const activeIndex = item && navState.itemId === item.id
    ? Math.min(Math.max(0, navState.index), Math.max(0, photos.length - 1))
    : 0;
  const activePhoto = photos[activeIndex] ?? null;
  const zoom = activePhoto && zoomState.fileId === activePhoto.storedFileId ? zoomState.zoom : 1;

  const activeFile: ProjectFilePreviewItem | null = item && activePhoto
    ? {
        id: activePhoto.storedFileId,
        fileName: `Bukti pengeluaran ${item.description || formatFinanceDate(item.expenseDate)} (${activeIndex + 1}/${photos.length})`,
        mimeType: "image/jpeg",
        sizeBytes: 0,
        uploadedAt: null,
        contentPath: activePhoto.contentPath,
      }
    : null;

  const setIndex = (nextIndex: number) => {
    if (!item || photos.length === 0) return;
    const bounded = Math.min(Math.max(0, nextIndex), photos.length - 1);
    setNavState({ itemId: item.id, index: bounded });
  };

  const setScale = (nextZoom: number) => {
    if (!activePhoto) return;
    setZoomState({ fileId: activePhoto.storedFileId, zoom: Math.min(4, Math.max(0.5, nextZoom)) });
  };

  const downloadName = item
    ? `bukti-${item.expenseDate.slice(0, 10)}-${activeIndex + 1}.jpg`
    : "bukti-pengeluaran.jpg";

  return (
    <Dialog open={Boolean(item && activeFile)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/85 backdrop-blur-none"
        className="fixed inset-0 left-0 top-0 z-50 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-[#202124] p-0 text-white shadow-none ring-0 sm:max-w-none"
      >
        {item && activeFile ? (
          <>
            <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#1d1e20] px-4 pt-[env(safe-area-inset-top)]">
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-sm font-semibold text-white sm:text-base">
                  {item.description || "Bukti Pengeluaran"}
                </DialogTitle>
                <p className="truncate text-xs text-white/75">
                  {formatFinanceDate(item.expenseDate)}
                  {photos.length > 1 ? ` · Foto ${activeIndex + 1} dari ${photos.length}` : ""}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                onClick={onClose}
                aria-label="Tutup pratinjau bukti"
                className="size-11 shrink-0 rounded-full text-white hover:bg-white/10 hover:text-white"
              >
                <X className="size-6" aria-hidden="true" />
              </Button>
            </header>

            <div className="min-h-0 flex-1 bg-[#292a2c]">
              <ImageDocumentCanvas key={activeFile.id} file={activeFile} zoom={zoom} showRetry />
            </div>

            {photos.length > 1 ? (
              <div
                role="group"
                aria-label="Navigasi foto bukti"
                className="flex shrink-0 items-center justify-center gap-2 border-t border-white/10 bg-[#1d1e20] px-3 py-2"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={activeIndex <= 0}
                  onClick={() => setIndex(activeIndex - 1)}
                  aria-label="Foto bukti sebelumnya"
                  className="size-11 rounded-lg bg-white/10 text-white hover:bg-white/15 hover:text-white sm:size-9"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>

                <div className="flex max-w-full items-center gap-1.5 overflow-x-auto px-1">
                  {photos.map((photo, index) => (
                    <Button
                      key={photo.storedFileId}
                      type="button"
                      variant="ghost"
                      onClick={() => setIndex(index)}
                      aria-label={`Lihat foto bukti ${index + 1}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={
                        index === activeIndex
                          ? "h-11 min-w-11 rounded-lg bg-white text-xs font-semibold text-[#1d1e20] hover:bg-white/90 sm:h-9 sm:min-w-9"
                          : "h-11 min-w-11 rounded-lg bg-white/10 text-xs font-medium text-white hover:bg-white/20 hover:text-white sm:h-9 sm:min-w-9"
                      }
                    >
                      {index + 1}
                    </Button>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={activeIndex >= photos.length - 1}
                  onClick={() => setIndex(activeIndex + 1)}
                  aria-label="Foto bukti berikutnya"
                  className="size-11 rounded-lg bg-white/10 text-white hover:bg-white/15 hover:text-white sm:size-9"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ) : null}

            <footer className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-[#191a1c] px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Perkecil gambar"
                  onClick={() => setScale(zoom - 0.25)}
                  className="size-11 rounded-lg bg-white/10 text-white hover:bg-white/15 hover:text-white sm:size-9"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Perbesar gambar"
                  onClick={() => setScale(zoom + 0.25)}
                  className="size-11 rounded-lg bg-white/10 text-white hover:bg-white/15 hover:text-white sm:size-9"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setScale(1)}
                  className="h-11 gap-1.5 rounded-lg bg-white/10 px-3 text-xs text-white hover:bg-white/15 hover:text-white sm:h-9"
                >
                  <Maximize className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Sesuaikan</span>
                </Button>
              </div>

              <Button
                type="button"
                onClick={() => void fileApi.downloadContent(activeFile.contentPath, downloadName)}
                aria-label="Unduh bukti transaksi"
                className="h-11 gap-2 rounded-lg bg-white/10 px-3 text-xs text-white hover:bg-white/15 sm:h-9"
              >
                <Download className="size-4" aria-hidden="true" />
                <span>Unduh</span>
              </Button>
            </footer>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
