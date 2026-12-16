"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { Camera, Loader2, Trash2, Pencil } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PhotoCaptionDialog } from "./PhotoCaptionDialog";
import { Progress } from "@/shared/components/ui/progress";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { MAX_REPORT_PHOTOS } from "@/workspaces/fields/supervisor/features/reports/schemas/photo-queue.schema";
import type { PhotoQueueItem } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";

export function PhotoUploadQueue({ items, disabled, onAddFiles, onReplaceFile, onRetry, onCaptionChange, onRemove }: {
  items: PhotoQueueItem[];
  disabled?: boolean;
  onAddFiles: (files: FileList) => void | Promise<unknown>;
  onReplaceFile: (id: string, file: File) => void | Promise<unknown>;
  onRetry: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
  onRemove: (id: string) => void;
}) {
  const [captionId, setCaptionId] = useState<string | null>(null);
  const captionPhoto = items.find(item => item.id === captionId);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replacementId = useRef<string | null>(null);
  const canAddMore = items.length < MAX_REPORT_PHOTOS;
  function openAddPicker(): void {
    replacementId.current = null;
    if (inputRef.current) inputRef.current.multiple = true;
    inputRef.current?.click();
  }
  function openReplacementPicker(id: string): void {
    replacementId.current = id;
    if (inputRef.current) inputRef.current.multiple = false;
    inputRef.current?.click();
  }
  function handleFileSelection(files: FileList | null): void {
    const targetId = replacementId.current;
    replacementId.current = null;
    if (inputRef.current) inputRef.current.multiple = true;
    if (!files?.length) return;
    if (targetId) void onReplaceFile(targetId, files[0]);
    else void onAddFiles(files);
  }
  return <div className="space-y-4">
    <div className="spv-radius-card border border-dashed border-primary/70 bg-surface-input px-4 py-5 text-center">
      <Camera aria-hidden="true" className="mx-auto size-10 text-primary" />
      <Button type="button" disabled={disabled || !canAddMore} onClick={openAddPicker} className="mt-3 spv-touch spv-radius-control bg-primary px-5 spv-text-body font-semibold text-primary-foreground">
        {canAddMore ? "Ambil atau Pilih Foto" : "Maksimal 15 Foto Tercapai"}
      </Button>
      <p className="mt-2 spv-text-label text-text-secondary">Minimal 1, maksimal 15 foto</p>
      <Input ref={inputRef} type="file" accept="image/jpeg,image/png,image/heic,image/heif,.jpg,.jpeg,.png,.heic,.heif" multiple className="hidden" onChange={(event) => {
        handleFileSelection(event.target.files);
        event.target.value = "";
      }} />
    </div>
    <p className="spv-text-label font-medium text-text-primary">{items.length} dari {MAX_REPORT_PHOTOS} foto</p>
    <div className="grid grid-cols-2 gap-3">
      {items.map((item, index) => <article key={item.id} className="min-w-0 space-y-2 spv-radius-card border border-border bg-surface p-2 shadow-xs">
        <div className="relative aspect-square overflow-hidden spv-radius-control bg-secondary">
          {item.previewUrl && !["image/heic", "image/heif"].includes(item.contentType) && <Image src={item.previewUrl} alt={`Foto laporan ${index + 1}`} fill unoptimized sizes="(max-width: 640px) 45vw, 240px" className="object-cover" />}
          {item.status === "uploaded" && item.storedFileId && ["image/heic", "image/heif"].includes(item.contentType)
            ? <StoredFileImage contentPath={`/files/${item.storedFileId}/content`} variant="thumb" alt={`Foto laporan ${index + 1}`} className="size-full object-cover" fallbackClassName="size-full" />
            : (!item.previewUrl || ["image/heic", "image/heif"].includes(item.contentType)) && <div className="grid h-full place-items-center p-2 text-center spv-text-label text-text-secondary">{item.storedFileId ? "Foto tersimpan" : item.file ? "Foto iPhone siap dikirim" : "Foto perlu dipilih ulang"}</div>}
          <Button type="button" aria-label={`Hapus foto ${index + 1}`} disabled={disabled || item.status === "uploading"} onClick={() => onRemove(item.id)} variant="secondary" size="icon" className="absolute right-2 top-2 !size-11 !spv-touch !spv-touch spv-radius-pill bg-surface text-primary shadow">
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
          {item.status === "uploading" && <Progress value={item.progress} aria-label={`Progres unggah foto ${index + 1}`} className="absolute inset-x-2 bottom-2 w-auto" />}
        </div>
        <div role="status" className="flex spv-touch w-full flex-col items-stretch gap-2 spv-text-label [&_[data-slot=badge]]:w-full [&_[data-slot=badge]]:justify-center [&_[data-slot=badge]]:whitespace-normal">
          <StatusBadge className="h-auto spv-touch w-full justify-center whitespace-normal px-2 py-1 text-center spv-text-label " tone={item.status === "failed" ? "danger" : item.status === "uploaded" ? "success" : item.status === "local" ? "muted" : "info"}>
            {item.status === "compressing" || item.status === "signing" ? <><Loader2 className="mr-1 inline size-3 animate-spin" />Menyiapkan…</> : item.status === "failed" ? "Gagal" : item.status === "uploading" ? (item.progress > 0 ? `Mengunggah ${item.progress}%` : "Mengunggah…") : item.status === "uploaded" ? "Terunggah" : "Siap dikirim"}
          </StatusBadge>
          {item.status === "failed" && item.file && <Button type="button" disabled={disabled} variant="outline" className="w-full whitespace-normal font-semibold text-status-danger-fg underline disabled:opacity-50" onClick={() => onRetry(item.id)}>Coba lagi</Button>}
          {item.status === "failed" && !item.file && <Button type="button" disabled={disabled} variant="outline" className="w-full whitespace-normal font-semibold text-primary underline disabled:opacity-50" onClick={() => openReplacementPicker(item.id)}>Pilih ulang</Button>}
        </div>
        <div className="space-y-2">
          {item.caption.trim() && <p className="line-clamp-2 break-words px-1 spv-text-label text-text-secondary">{item.caption}</p>}
          <Button type="button" variant="outline" disabled={disabled} onClick={() => setCaptionId(item.id)} className="h-auto spv-touch w-full whitespace-normal px-2 spv-text-label"><Pencil className="size-4 shrink-0" />{item.caption ? "Edit" : "Tambah"} keterangan</Button>
        </div>
      </article>)}
      {items.length > 0 && canAddMore && <Button type="button" disabled={disabled} onClick={openAddPicker} variant="outline" aria-label="Tambah foto" className="grid h-auto aspect-square place-items-center spv-radius-card border border-dashed border-primary/70 text-primary"><Camera aria-hidden="true" className="size-9" /></Button>}
    </div>
    {captionPhoto && <PhotoCaptionDialog key={captionPhoto.id} photo={captionPhoto} index={items.findIndex(item => item.id === captionPhoto.id)} total={items.length} disabled={disabled} onClose={() => setCaptionId(null)} onSave={onCaptionChange} />}
  </div>;
}
