"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, CheckCircle2, Eye, LoaderCircle, X } from "lucide-react";
import type { useExpenseProof } from "../hooks/use-expense-proof";
import { isHeicExpenseProof, proofSize } from "../lib/prepare-expense-proof";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { SupervisorPhotoViewer } from "@/workspaces/fields/supervisor/components/SupervisorPhotoViewer";
import { ExpenseProofHelp } from "./ExpenseProofHelp";
import { expenseProofFileName } from "../lib/expense-proof-file-name";

export function ExpenseProofPicker({ editor, disabled, expenseDate }: { editor: ReturnType<typeof useExpenseProof>; disabled: boolean; expenseDate: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const photos = editor.items.filter(item => item.url).map(item => ({ id: item.id, previewUrl: item.url! }));
  return <div className="min-w-0 space-y-3">
    <div className="spv-expense-proof-heading"><Label htmlFor="expense-proof">Bukti Foto <span className="spv-text-label font-normal text-text-secondary">({editor.items.length}/10, wajib)</span></Label><ExpenseProofHelp /></div>
    <Input ref={input} id="expense-proof" type="file" accept="image/jpeg,image/png,image/heic,image/heif,.jpg,.jpeg,.png,.heic,.heif" multiple tabIndex={-1} className="hidden" disabled={disabled}
      onChange={event => { void editor.selectFiles(Array.from(event.target.files ?? [])); event.target.value = ""; }} />
    {editor.items.length > 0 && (
      <ul className="spv-expense-proof-list">
        {editor.items.map((item, index) => {
          const isHeic = Boolean(item.prepared && isHeicExpenseProof(item.prepared.file.type));
          const fileName = item.prepared && /^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ? expenseProofFileName(expenseDate, index + 1, item.prepared.file.type) : item.name;
          const photoIndex = photos.findIndex(photo => photo.id === item.id);
          const openViewer = () => { if (!disabled && photoIndex >= 0) setActive(photoIndex); };
          return (
            <li key={item.id} className="spv-expense-proof-item">
              {item.url ? (
                <button type="button" disabled={disabled} onClick={openViewer} aria-label={`Pratinjau foto bukti ${index + 1}`} className="spv-expense-proof-thumb-btn">
                  <Image src={item.url} alt={`Foto bukti pengeluaran ${index + 1}`} width={160} height={160} unoptimized className="spv-expense-proof-thumb-img" />
                </button>
              ) : (
                <span className="spv-expense-proof-thumb-btn spv-expense-proof-thumb-placeholder" aria-hidden="true">
                  {item.status === "preparing" ? <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" /> : isHeic ? <strong className="spv-text-label font-semibold">{item.prepared?.file.type === "image/heif" ? "HEIF" : "HEIC"}</strong> : <Camera className="size-5" />}
                </span>
              )}
              <div className="spv-expense-proof-body">
                <div className="spv-expense-proof-top">
                  <strong className="spv-expense-proof-title" title={fileName}>Foto bukti {index + 1}</strong>
                  <Button type="button" variant="ghost" size="icon" disabled={disabled} aria-label={`Hapus ${item.name}`} onClick={() => { setActive(null); editor.remove(item.id); }} className="spv-expense-proof-remove"><X /></Button>
                </div>
                {item.status === "preparing" && <p role="status" className="spv-expense-proof-status spv-expense-proof-status-loading"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />Menyiapkan foto…</p>}
                {item.status === "failed" && <p role="alert" className="spv-expense-proof-error">{item.error}</p>}
                {item.prepared && (
                  <>
                    <p role="status" className="spv-expense-proof-status spv-expense-proof-status-ready"><CheckCircle2 aria-hidden="true" />Siap diunggah</p>
                    <div className="spv-expense-proof-meta">
                      <span className="spv-expense-proof-size" title={`Ukuran asli ${proofSize(item.prepared.originalBytes)} → ${proofSize(item.prepared.file.size)}`}>{proofSize(item.prepared.file.size)}</span>
                      {!isHeic && <>
                        <span aria-hidden="true" className="spv-expense-proof-dot">·</span>
                        <Button type="button" variant="ghost" disabled={disabled} onClick={openViewer} className="spv-expense-proof-inspect"><Eye aria-hidden="true" />Periksa Foto</Button>
                      </>}
                    </div>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    )}
    <Button type="button" variant="outline" disabled={disabled || editor.items.length >= 10} onClick={() => input.current?.click()}
      data-compact={editor.items.length > 0 ? "true" : undefined}
      aria-describedby="expense-proof-help" className="spv-expense-proof-select min-h-16 w-full min-w-0 gap-3 spv-radius-control border-dashed border-primary bg-primary-soft spv-text-body text-primary">
      <Camera className="size-6" /><strong>{editor.items.length ? "Tambah Foto Bukti" : "Pilih Foto Bukti"}</strong>{editor.items.length === 0 && <span>Foto struk atau nota (JPG/PNG/HEIC)</span>}
    </Button>
    {editor.error && <p role="alert" className="spv-text-label text-status-danger-fg">{editor.error}</p>}
    <SupervisorPhotoViewer appearance="dark" photos={photos} activeIndex={active} onIndexChange={setActive} />
  </div>;
}
