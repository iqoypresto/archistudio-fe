"use client";
import { useState } from "react";
import { CalendarDays, Check, ReceiptText, ZoomIn } from "lucide-react";
import { ApiError } from "@/core/api/api-error";
import { Button } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { SupervisorAsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorPhotoViewer } from "@/workspaces/fields/supervisor/components/SupervisorPhotoViewer";
import { useExpenseDetailQuery } from "../hooks/expense.hooks";
import { EXPENSE_CATEGORIES, expenseDateLabel, rupiah } from "../lib/expense.utils";
import type { ExpenseItem } from "../types/expense.types";
import { ExpenseCategoryIcon } from "./ExpenseCategoryIcon";
import { ExpenseProjectContext } from "./ExpenseProjectContext";

function timestamp(value: string) { return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value)) + " WIB"; }
export function SupervisorExpenseDetailPage({ expenseId }: { expenseId: string }) {
  const query = useExpenseDetailQuery(expenseId);
  const missing = query.error instanceof ApiError && [403, 404].includes(query.error.statusCode);
  return <SupervisorAsyncStateView skeleton="expense-detail" isLoading={query.isLoading} isFetching={query.isFetching} isError={query.isError && !missing} error={query.error} data={missing ? undefined : query.data} onRetry={() => void query.refetch()} emptyTitle="Pengeluaran tidak ditemukan" emptyDescription="Catatan tidak tersedia atau tidak dapat diakses.">
    {item => <ExpenseDetail item={item} />}
  </SupervisorAsyncStateView>;
}
function ExpenseDetail({ item }: { item: ExpenseItem }) {
  const [active, setActive] = useState<number | null>(null);
  const category = EXPENSE_CATEGORIES.find(entry => entry.value === item.category);
  const photos = item.proofPhotos?.length ? item.proofPhotos : [{ storedFileId: item.proofStoredFileId, contentPath: item.proofContentPath, sortOrder: 0 }];
  return <div className="spv-expense-detail">
    <ExpenseProjectContext context={{ project: item.project, area: item.area }} />
    <section className="spv-expense-detail-summary">
      <div className="spv-expense-detail-amount"><ExpenseCategoryIcon category={item.category} /><h2>{category?.label}</h2><p>{rupiah(item.amount)}</p><span className="spv-expense-saved-badge"><Check aria-hidden="true" />Berhasil Diunggah</span></div>
      <dl><div><dt>Tanggal Pengeluaran</dt><dd>{expenseDateLabel(item.expenseDate)}</dd></div>
        {item.createdAt && <div><dt>Dicatat</dt><dd>{timestamp(item.createdAt)}</dd></div>}
        <div><dt>Keterangan</dt><dd>{item.description}</dd></div><div><dt>Penanggung Jawab</dt><dd>{item.supervisor.name} (Supervisor)</dd></div></dl>
    </section>
    <section className="spv-expense-proof-card"><h2><ReceiptText aria-hidden="true" />Bukti Pembayaran</h2><div>
      {photos.map((photo, index) => <div key={photo.storedFileId} className="spv-expense-proof-row"><Button variant="ghost" className="spv-expense-proof-thumbnail" aria-label={`Pratinjau bukti ${index+1}`} onClick={() => setActive(index)}><StoredFileImage contentPath={photo.contentPath} variant="thumb" alt={`Bukti pembayaran ${index+1}`} className="spv-expense-proof-image" fallbackClassName="spv-expense-proof-image" /></Button>
        <div><strong title={photo.fileName || undefined}>Foto bukti {index+1}</strong>{photo.uploadedAt && <p>Diunggah {timestamp(photo.uploadedAt)}</p>}</div></div>)}
      <Button variant="outline" className="spv-expense-open-proof" onClick={() => setActive(0)}><ZoomIn />Lihat & Perbesar Bukti</Button>
    </div></section>
    <SupervisorPhotoViewer appearance="dark" photos={photos.map(photo => ({ id: photo.storedFileId, contentPath: photo.contentPath }))} activeIndex={active} onIndexChange={setActive}
      footer={<div className="spv-expense-viewer-context"><div><strong>{category?.label}</strong><strong>{rupiah(item.amount)}</strong><span><CalendarDays aria-hidden="true" />{expenseDateLabel(item.expenseDate)}</span></div><p>Keterangan</p><p>{item.description}</p></div>} />
  </div>;
}
