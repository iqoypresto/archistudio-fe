"use client";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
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
export function ManagerFinanceProofViewer({ items, selection, onSelect }: { items: ExpenseItem[]; selection: FinanceProofSelection | null; onSelect: (selection: FinanceProofSelection | null) => void }) {
  const item = selection ? items[selection.transaction] : undefined;
  const photos = item ? financeProofs(item) : [];
  const photo = selection ? photos[selection.photo] : undefined;
  function movePhoto(delta: number) { if (selection) onSelect({ ...selection, photo: selection.photo + delta }); }
  function moveTransaction(delta: number) { if (selection) onSelect({ transaction: selection.transaction + delta, photo: 0 }); }
  return <ManagerDialog open={Boolean(item)} onOpenChange={open => { if (!open) void closeManagerOverlayBeforeNavigation().then(() => onSelect(null)); }}><ManagerDialogContent className="manager-finance-viewer">
    {item && selection && <><DialogHeader><DialogTitle>Bukti Pengeluaran</DialogTitle><DialogDescription>Transaksi {selection.transaction + 1} dari {items.length} pada halaman ini<br />{item.project.name} · {item.area.name}<br />{item.supervisor.name} · {formatIdDate(item.expenseDate)}</DialogDescription></DialogHeader>
      <p aria-live="polite">Foto {selection.photo + 1} dari {photos.length}</p>
      {photo && <ProofImage key={`${item.id}-${photo.storedFileId}`} path={photo.contentPath} photoNumber={selection.photo + 1}
        onPrevious={selection.photo > 0 ? () => movePhoto(-1) : undefined} onNext={selection.photo < photos.length - 1 ? () => movePhoto(1) : undefined} />}
      <div className="manager-finance-viewer-controls"><Button variant="outline" disabled={selection.photo === 0} onClick={() => movePhoto(-1)}><ArrowLeft aria-hidden />Foto sebelumnya</Button><Button variant="outline" disabled={selection.photo >= photos.length - 1} onClick={() => movePhoto(1)}>Foto berikutnya<ArrowRight aria-hidden /></Button></div>
      <div className="manager-finance-photo-dots" aria-label="Pilih foto">{photos.map((p, index) => <Button key={p.storedFileId} variant="ghost" aria-label={`Foto ${index + 1}`} aria-pressed={selection.photo === index} onClick={() => onSelect({ ...selection, photo: index })}><span /></Button>)}</div>
      <div className="manager-finance-viewer-caption"><span>{EXPENSE_CATEGORIES.find(c => c.value === item.category)?.label}</span><strong>{financeMoney(item.amount)}</strong><p>{item.description}</p></div>
      <div className="manager-finance-viewer-controls"><Button variant="outline" disabled={selection.transaction === 0} onClick={() => moveTransaction(-1)}><ArrowLeft aria-hidden />Transaksi sebelumnya</Button><Button variant="outline" disabled={selection.transaction === items.length - 1} onClick={() => moveTransaction(1)}>Transaksi berikutnya<ArrowRight aria-hidden /></Button></div>
    </>}
  </ManagerDialogContent></ManagerDialog>;
}
function ProofImage({ path, photoNumber, onPrevious, onNext }: { path: string; photoNumber: number; onPrevious?: () => void; onNext?: () => void }) {
  const [zoom, setZoom] = useState(false); const touch = useRef<{ x: number; y: number } | null>(null);
  return <><Button className="manager-finance-zoom" variant="outline" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? <Minus aria-hidden /> : <Plus aria-hidden />}{zoom ? "Kecilkan" : "Perbesar foto"}</Button>
    <div className={`manager-finance-photo-stage ${zoom ? "is-zoomed" : ""}`} onTouchStart={event => { const point = event.touches[0]; touch.current = point && event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null; }}
      onTouchEnd={event => { const point = event.changedTouches[0]; if (!zoom && point && touch.current) { const dx = point.clientX - touch.current.x; const dy = point.clientY - touch.current.y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx > 0) onPrevious?.(); else onNext?.(); } } touch.current = null; }}>
      <StoredFileImage contentPath={path} variant="full" eager alt={`Bukti pengeluaran foto ${photoNumber}`} className="manager-finance-proof-image" />
    </div></>;
}
