"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { fileApi } from "@/core/api/file.api";
import { getAuthGeneration } from "@/core/auth/auth-lifecycle";
import { Button } from "@/shared/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { ManagerDialog, ManagerDialogContent } from "../../shell/ManagerDialog";
import { closeManagerOverlayBeforeNavigation } from "../../shell/use-manager-overlay-back";
import { formatIdDate } from "@/shared/lib/formatters";
import type { ExpenseItem } from "./types/expense.types";
import { financeMoney, financeProofs } from "./manager-finance-display";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";

export interface FinanceProofSelection { transaction: number; photo: number }

function proofExtension(mimeType: string): string {
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("webp")) return "webp";
  return "jpg";
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ManagerFinanceProofViewer({ items, selection, onSelect }: { items: ExpenseItem[]; selection: FinanceProofSelection | null; onSelect: (selection: FinanceProofSelection | null) => void }) {
  const [downloading, setDownloading] = useState(false);
  const item = selection ? items[selection.transaction] : undefined;
  const photos = item ? financeProofs(item) : [];
  const photo = selection ? photos[selection.photo] : undefined;
  function movePhoto(delta: number) { if (selection) onSelect({ ...selection, photo: selection.photo + delta }); }

  async function downloadAll() {
    if (!item || !photos.length || downloading) return;
    setDownloading(true);
    const generation = getAuthGeneration();
    const datePart = item.expenseDate.slice(0, 10);
    try {
      for (let index = 0; index < photos.length; index += 1) {
        const entry = await fileApi.getCachedEntry(photos[index]!.contentPath, "full");
        if (generation !== getAuthGeneration()) return;
        const ext = proofExtension(entry.blob.type);
        triggerBlobDownload(entry.blob, `bukti-${datePart}-${index + 1}.${ext}`);
        if (photos.length > 1 && index < photos.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 150));
        }
      }
    } catch (error) {
      if (generation === getAuthGeneration()) toast.error(error instanceof Error ? error.message : "Unduh foto gagal. Coba kembali.");
    } finally {
      if (generation === getAuthGeneration()) setDownloading(false);
    }
  }

  return <ManagerDialog open={Boolean(item)} onOpenChange={open => { if (!open) void closeManagerOverlayBeforeNavigation().then(() => onSelect(null)); }}><ManagerDialogContent className="manager-finance-viewer">
    {item && selection && <><DialogHeader className="manager-finance-viewer-header"><DialogTitle>Bukti Pengeluaran</DialogTitle><DialogDescription>{item.supervisor.name} · {formatIdDate(item.expenseDate)}</DialogDescription></DialogHeader>
      <div className="manager-finance-viewer-meta">
        <p aria-live="polite">Foto {selection.photo + 1} dari {photos.length}</p>
        <Button type="button" variant="outline" className="manager-finance-viewer-download" disabled={!photos.length || downloading} aria-label={photos.length > 1 ? `Unduh semua ${photos.length} foto` : "Unduh foto"} onClick={() => void downloadAll()}>
          <Download aria-hidden />{downloading ? <span>Mengunduh…</span> : photos.length > 1 ? <><span>Unduh Semua</span><span className="manager-finance-count-badge is-dark">{photos.length}</span></> : <span>Unduh</span>}
        </Button>
      </div>
      {photo && <ProofImage key={`${item.id}-${photo.storedFileId}`} path={photo.contentPath} photoNumber={selection.photo + 1}
        onPrevious={selection.photo > 0 ? () => movePhoto(-1) : undefined} onNext={selection.photo < photos.length - 1 ? () => movePhoto(1) : undefined} />}
      <div className="manager-finance-viewer-footer">
        <div className="manager-finance-viewer-controls"><Button variant="outline" disabled={selection.photo === 0} onClick={() => movePhoto(-1)}><ArrowLeft aria-hidden />Foto sebelumnya</Button><Button variant="outline" disabled={selection.photo >= photos.length - 1} onClick={() => movePhoto(1)}>Foto berikutnya<ArrowRight aria-hidden /></Button></div>
        <div className="manager-finance-viewer-caption"><div><span>{EXPENSE_CATEGORIES.find(c => c.value === item.category)?.label}</span><strong>{financeMoney(item.amount)}</strong></div><p>{item.description}</p></div>
      </div>
    </>}
  </ManagerDialogContent></ManagerDialog>;
}

function ProofImage({ path, photoNumber, onPrevious, onNext }: { path: string; photoNumber: number; onPrevious?: () => void; onNext?: () => void }) {
  const [zoom, setZoom] = useState(false); const touch = useRef<{ x: number; y: number } | null>(null);
  return <div className={`manager-finance-photo-stage ${zoom ? "is-zoomed" : ""}`} onTouchStart={event => { const point = event.touches[0]; touch.current = point && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null; }}
    onTouchEnd={event => { const point = event.changedTouches[0]; if (!zoom && point && touch.current) { const dx = point.clientX - touch.current.x; const dy = point.clientY - touch.current.y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx > 0) onPrevious?.(); else onNext?.(); } } touch.current = null; }}>
    <StoredFileImage contentPath={path} variant="full" eager alt={`Bukti pengeluaran foto ${photoNumber}`} className="manager-finance-proof-image" />
    <Button className="manager-finance-zoom" variant="outline" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? <Minus aria-hidden /> : <Plus aria-hidden />}{zoom ? "Kecilkan" : "Perbesar foto"}</Button>
  </div>;
}
