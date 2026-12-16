"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, CheckCircle2, Eye, LoaderCircle, X } from "lucide-react";
import type { useExpenseProof } from "../hooks/use-expense-proof";
import { proofSize } from "../lib/prepare-expense-proof";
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
    <Input ref={input} id="expense-proof" type="file" accept="image/jpeg,image/png" multiple tabIndex={-1} className="hidden" disabled={disabled}
      onChange={event => { void editor.selectFiles(Array.from(event.target.files ?? [])); event.target.value = ""; }} />
    <Button type="button" variant="outline" disabled={disabled || editor.items.length >= 10} onClick={() => input.current?.click()}
      aria-describedby="expense-proof-help" className="spv-expense-proof-select min-h-16 w-full min-w-0 gap-3 spv-radius-control border-dashed border-primary bg-primary-soft spv-text-body text-primary">
      <Camera className="size-6" /><strong>{editor.items.length ? "Tambah Foto Bukti" : "Pilih Foto Bukti"}</strong><span>Foto struk atau nota (JPG/PNG)</span>
    </Button>
    {editor.error && <p role="alert" className="spv-text-label text-status-danger-fg">{editor.error}</p>}
    <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
      {editor.items.map((item, index) => <li key={item.id} className="min-w-0 space-y-2 spv-radius-control border border-border bg-surface p-3">
        <div className="flex min-w-0 items-start justify-between gap-2"><p className="min-w-0 break-all spv-text-label text-text-secondary">{item.prepared && /^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ? expenseProofFileName(expenseDate, index + 1, item.prepared.file.type) : item.name}</p>
          <Button type="button" variant="ghost" size="icon" disabled={disabled} aria-label={`Hapus ${item.name}`} onClick={() => { setActive(null); editor.remove(item.id); }}><X /></Button></div>
        {item.url && <Image src={item.url} alt="Foto bukti pengeluaran" width={480} height={320} unoptimized className="h-32 w-full min-w-0 spv-radius-control object-contain" />}
        {item.status === "preparing" && <p role="status" className="flex items-center gap-2 spv-text-label"><LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />Menyiapkan foto…</p>}
        {item.status === "failed" && <p role="alert" className="spv-text-label text-status-danger-fg">{item.error}</p>}
        {item.prepared && <><p role="status" className="flex items-center gap-2 spv-text-label font-semibold text-status-success-fg"><CheckCircle2 className="size-4" />Siap diunggah</p>
          <p className="spv-text-label text-text-secondary">{proofSize(item.prepared.originalBytes)} → {proofSize(item.prepared.file.size)}</p>
          <Button type="button" variant="ghost" disabled={disabled} onClick={() => setActive(photos.findIndex(photo => photo.id === item.id))} className="w-full min-w-0"><Eye className="size-4" />Periksa Foto</Button></>}
      </li>)}
    </ul>
    <SupervisorPhotoViewer appearance="dark" photos={photos} activeIndex={active} onIndexChange={setActive} />
  </div>;
}
