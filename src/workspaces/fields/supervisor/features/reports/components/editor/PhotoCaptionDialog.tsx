"use client";

import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";
import { SupervisorPhotoPreview } from "@/workspaces/fields/supervisor/components/SupervisorPhotoPreview";
import type { PhotoQueueItem } from "../../types/photo-queue.types";

export function PhotoCaptionDialog({ photo, index, total, disabled, onClose, onSave }: {
  photo: PhotoQueueItem; index: number; total: number; disabled?: boolean;
  onClose: () => void; onSave: (id: string, caption: string) => void;
}) {
  const [caption, setCaption] = useState(photo.caption);
  const isHeic = ["image/heic", "image/heif"].includes(photo.contentType);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <SupervisorDialogContent className="max-h-[90dvh] gap-4">
      <DialogHeader><DialogTitle>Keterangan Foto</DialogTitle><DialogDescription>Foto {index + 1} dari {total}</DialogDescription></DialogHeader>
      <div className="flex h-56 items-center justify-center overflow-hidden spv-radius-control bg-[var(--project-illustration-paper)]">
        <SupervisorPhotoPreview photo={{ id: photo.id, previewUrl: photo.previewUrl,
          pendingMessage: isHeic ? "Jika browser belum mendukung HEIC, pratinjau tersedia setelah unggahan selesai." : undefined,
          contentPath: photo.status === "uploaded" && photo.storedFileId ? `/files/${photo.storedFileId}/content` : null }} alt={`Foto laporan ${index + 1}`} />
      </div>
      <div className="space-y-2"><Label htmlFor="photo-caption">Keterangan</Label>
        <Textarea id="photo-caption" value={caption} onChange={event => setCaption(event.target.value)} maxLength={500} rows={3} disabled={disabled} placeholder="Isi keterangan foto" className="spv-text-body" />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
        <Button type="button" disabled={disabled} onClick={() => { onSave(photo.id, caption); onClose(); }}>Simpan Keterangan</Button>
      </div>
    </SupervisorDialogContent>
  </Dialog>;
}
