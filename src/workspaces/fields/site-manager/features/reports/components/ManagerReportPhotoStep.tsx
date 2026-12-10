"use client";
import { ManagerDialog, ManagerDialogContent as DialogContent } from "@/workspaces/fields/site-manager/shell/ManagerDialog";
import { useState } from "react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { DialogHeader, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { Progress } from "@/shared/components/ui/progress";
import { type ManagerPhoto, validateManagerFile } from "../schemas/manager-report.schema";
import { ManagerPhotoPreview } from "./ManagerPhotoPreview";
export function ManagerReportPhotoStep({ photos, onChange, onError, onRemove }: { onRemove: (p: ManagerPhoto) => void; photos: ManagerPhoto[]; onChange: (p: ManagerPhoto[]) => void; onError: (e: string) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const photo = photos.find(p => p.id === editing);
  return <section className="space-y-4 rounded-xl border bg-surface p-4">
    <h2 className="font-semibold">Foto dokumentasi ({photos.length}/20)</h2><p className="text-sm">JPG, PNG, WebP; maksimal 5 MB per foto. Keterangan wajib.</p>
    <Input aria-label="Pilih foto laporan" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => {
      const files = Array.from(e.target.files ?? []); e.target.value = "";
      if (files.some(f => !validateManagerFile(f))) { onError("Foto harus JPG, PNG, WebP dan maksimal 5 MB."); return; }
      if (photos.length + files.length > 20) { onError("Maksimal 20 foto. Hapus foto yang tidak diperlukan."); return; }
      onChange([...photos, ...files.map(file => ({ id: crypto.randomUUID(), name: file.name, file, caption: "", progress: 0 }))]);
    }} />
    {photos.map(p => <div key={p.id} className="space-y-2 rounded-lg border p-3">
      <ManagerPhotoPreview photo={p} /><p className="break-all font-medium">{p.name}</p><p className="whitespace-pre-wrap text-sm">{p.caption || "Keterangan belum diisi"}</p>
      <Progress value={p.progress} aria-label={`Unggah ${p.name}: ${p.progress}%`} />
      {p.error && <p role="alert" className="text-destructive">{p.error}</p>}
      {!p.file && !p.storedFileId && <label className="block text-sm">Pilih ulang foto<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (!validateManagerFile(file)) { onError("Format/ukuran foto tidak sesuai."); return; } onChange(photos.map(x => x.id === p.id ? { ...x, file, name: file.name } : x)); }} /></label>}
      <div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setEditing(p.id)}>Keterangan</Button><Button type="button" variant="outline" onClick={() => onRemove(p)}>Hapus</Button></div>
    </div>)}
    <ManagerDialog open={Boolean(photo)} onOpenChange={open => { if (!open) setEditing(null); }}><DialogContent><DialogHeader><DialogTitle>Keterangan foto</DialogTitle><DialogDescription>{photo?.name}</DialogDescription></DialogHeader>
      <Textarea aria-label="Keterangan foto" maxLength={500} value={photo?.caption ?? ""} onChange={e => onChange(photos.map(p => p.id === editing ? { ...p, caption: e.target.value } : p))} />
      <Button type="button" onClick={() => setEditing(null)}>Selesai</Button>
    </DialogContent></ManagerDialog>
  </section>;
}
