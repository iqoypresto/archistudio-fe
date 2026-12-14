"use client";
import { useRef, type Dispatch, type SetStateAction } from "react";
import { useManagerPhotoPreparation } from "../hooks/use-manager-photo-preparation";
import { Camera, X } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/progress";
import { StatusBadge } from "@/shared/components/ui/StatusBadge";
import { managerPhotoState } from "../lib/manager-photo-state";
import { type ManagerPhoto, validateManagerFile } from "../schemas/manager-report.schema";
import { ManagerPhotoPreview } from "./ManagerPhotoPreview";
export function ManagerReportPhotoStep({ photos, onChange, onError, onRemove, onRetry, uploading = false }: { onRetry: (p: ManagerPhoto) => void; uploading?: boolean; onRemove: (p: ManagerPhoto) => void; photos: ManagerPhoto[]; onChange: Dispatch<SetStateAction<ManagerPhoto[]>>; onError: (e: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const preparation = useManagerPhotoPreparation(onChange);
  return <Card className="manager-report-section"><CardContent>
    <div className="manager-report-photo-heading"><h2>Foto Dokumentasi ({photos.length} / 20)</h2><span>Wajib min. 1</span></div>
    <input ref={input} hidden tabIndex={-1} aria-label="Pilih foto laporan" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => {
      const files = Array.from(e.target.files ?? []); e.target.value = "";
      if (files.some(f => !validateManagerFile(f))) { onError("Foto harus JPG, PNG, WebP dan maksimal 5 MB."); return; }
      if (photos.length + files.length > 20) { onError("Maksimal 20 foto. Hapus foto yang tidak diperlukan."); return; }
      const pending = files.map(file => ({ id: crypto.randomUUID(), name: file.name, file, caption: "", progress: 0, preparing: true }));
      onChange(current => [...current, ...pending]);
      for (const photo of pending) void preparation.prepare(photo.id, photo.file);
    }} />
    <div className="manager-report-photo-grid">{photos.map((p, index) => <div key={p.id} className="manager-report-photo-tile">
      <div className="manager-report-photo-image"><ManagerPhotoPreview photo={p} /><Button type="button" variant="secondary" size="icon" className="manager-remove-report-photo" aria-label={`Hapus foto ${index + 1}: ${p.name}`} onClick={() => { preparation.cancel(p.id); onRemove(p); }}><X aria-hidden /></Button></div>
      <div role="status"><StatusBadge tone={managerPhotoState(p, uploading).tone} className="h-auto min-h-8 w-full justify-center whitespace-normal text-center">{managerPhotoState(p, uploading).label}</StatusBadge></div>
      <Input aria-label={`Keterangan foto ${index + 1} (opsional)`} placeholder="Keterangan (opsional)" maxLength={500} value={p.caption} onChange={e => { const caption = e.target.value; onChange(current => current.map(x => x.id === p.id ? { ...x, caption } : x)); }} />
      {uploading && !p.storedFileId && p.progress > 0 && <Progress value={p.progress} aria-label={`Unggah ${p.name}: ${p.progress}%`} />}
      {p.error && <><p role="alert" className="text-destructive">{p.error}</p><Button type="button" variant="outline" onClick={() => { const file = p.originalFile ?? p.file; if (p.preparationFailed && file) void preparation.prepare(p.id, file, p.uploadSessionId); else onRetry(p); }}>Coba lagi</Button></>}
      {!p.file && !p.storedFileId && <label className="text-sm">Pilih ulang foto<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (!validateManagerFile(file)) { onError("Format/ukuran foto tidak sesuai."); return; } onChange(current => current.map(x => x.id === p.id ? { ...x, file, name: file.name, storedFileId: undefined } : x)); void preparation.prepare(p.id, file, p.uploadSessionId); }} /></label>}
    </div>)}
      {photos.length < 20 && <Button type="button" variant="outline" className="manager-add-report-photo" onClick={() => input.current?.click()}><Camera aria-hidden /><strong>+ Tambah Foto</strong><span>JPG/PNG/WebP · Maks 5 MB</span></Button>}
    </div>
    <p className="manager-report-photo-hint">Keterangan foto opsional, maksimal 500 karakter.</p>
  </CardContent></Card>;
}
