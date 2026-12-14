"use client";
import { ManagerDialog, ManagerDialogContent } from "@/workspaces/fields/site-manager/shell/ManagerDialog";
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import type { ManagerPhoto, ManagerReportValues } from "../schemas/manager-report.schema";
import { ManagerPhotoPreview } from "./ManagerPhotoPreview";
interface Props { mode: "send" | "exit" | null; onDismiss: () => void; onConfirm: () => void; areaLabel: string; period: string; values: ManagerReportValues; photos: ManagerPhoto[]; uncertain: boolean; pending: boolean; saving?: boolean }
export function ManagerReportConfirmation({ mode, onDismiss, onConfirm, areaLabel, period, values, photos, uncertain, pending, saving = false }: Props) {
  return <ManagerDialog open={mode !== null} onOpenChange={open => { if (!open) onDismiss(); }}><ManagerDialogContent className="manager-report-confirmation">
    <DialogHeader><DialogTitle>{mode === "send" ? "Ringkasan Laporan" : "Keluar dari pengisian?"}</DialogTitle>
      <DialogDescription>{mode === "send" ? "Periksa isi dan dokumentasi. Laporan yang sudah dikirim tidak dapat diedit." : saving ? "Laporan sedang disimpan. Tunggu hasil pengiriman sebelum keluar." : uncertain ? "Hasil penyimpanan harus diperiksa terlebih dahulu." : "Isian sementara akan dihapus dan sesi unggahan dibatalkan."}</DialogDescription>
    </DialogHeader>
    {mode === "send" && <div className="manager-report-summary"><section><h2>{areaLabel}</h2><p>{period}</p></section>
      <section><h3>Isi Laporan</h3>{values.bodyBlocks.map((block, index) => <p key={index} className="whitespace-pre-wrap break-words">{block.type === "bullet" ? "• " : ""}{block.text}</p>)}</section>
      <section><h3>Foto Dokumentasi ({photos.length})</h3><div className="manager-report-summary-photos">{photos.map(photo => <figure key={photo.id}><ManagerPhotoPreview photo={photo} /><figcaption>{photo.caption}</figcaption></figure>)}</div></section>
    </div>}
    <DialogFooter><Button type="button" variant="outline" disabled={pending} onClick={onDismiss}>{mode === "send" ? "Batal" : "Tetap di sini"}</Button><Button type="button" disabled={pending || saving} onClick={onConfirm}>{saving ? "Menyimpan laporan…" : pending ? "Memproses…" : mode === "send" ? "Kirim Laporan" : uncertain ? "Periksa status" : "Batalkan dan keluar"}</Button></DialogFooter>
  </ManagerDialogContent></ManagerDialog>;
}
