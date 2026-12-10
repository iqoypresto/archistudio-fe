"use client";
import { ManagerDialog, ManagerDialogContent as DialogContent } from "@/workspaces/fields/site-manager/shell/ManagerDialog";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { DialogHeader, DialogTitle, DialogDescription } from "@/shared/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import { ManagerFilePreview } from "@/workspaces/fields/site-manager/shell/ManagerFilePreview";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { formatIdDate } from "@/shared/lib/formatters";
import { managerFinanceApi } from "./api/manager-finance.api";
import { useManagerFinance, useManagerFinanceContext } from "./hooks/manager-finance.hooks";
import type { ExpenseCategory } from "./types/expense.types";
import { ManagerFinanceSummary } from "./ManagerFinanceSummary";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
const money = (v: string) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(BigInt(v));
function monday() { const today = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", dateStyle: "short" }).format(new Date()) + "T00:00:00Z"); today.setUTCDate(today.getUTCDate() - (today.getUTCDay() + 6) % 7); return today.toISOString().slice(0, 10); }
export function ManagerFinanceContent() {
  const context = useManagerFinanceContext(); const params = useSearchParams(); const path = usePathname(); const router = useRouter();
  const projectId = params.get("projectId") ?? context.data?.projects[0]?.id ?? "";
  const rawWeek = params.get("weekStart"); const weekStart = rawWeek && /^\d{4}-\d{2}-\d{2}$/.test(rawWeek) && Number.isFinite(Date.parse(rawWeek)) ? rawWeek : monday();
  const categoryValue = params.get("category"); const category = EXPENSE_CATEGORIES.some(c => c.value === categoryValue) ? categoryValue as ExpenseCategory : undefined;
  const areaId = params.get("areaId") || undefined; const page = Math.max(1, Math.trunc(Number(params.get("page")) || 1));
  const valid = Boolean(context.data?.projects.some(p => p.id === projectId) && (!areaId || context.data.areas.some(a => a.id === areaId && a.projectId === projectId)));
  const scope = { projectId, weekStart, category, areaId, page }; const { list, summary } = useManagerFinance(scope, valid);
  const [preview, setPreview] = useState<ProjectFilePreviewItem | null>(null); const [exportOpen, setExportOpen] = useState(false); const [exporting, setExporting] = useState(false);
  function change(values: Record<string, string | undefined>) { const next = new URLSearchParams(params); next.delete("page"); for (const [k, v] of Object.entries(values)) { if (v) next.set(k, v); else next.delete(k); } router.push(`${path}?${next}`); }
  function shift(days: number) { change({ weekStart: new Date(Date.parse(weekStart + "T00:00:00Z") + days * 86400000).toISOString().slice(0, 10) }); }
  async function download() {
    setExporting(true); const generation = getAuthGeneration();
    try { const blob = await managerFinanceApi.export(scope, getAuthSignal()); if (generation !== getAuthGeneration()) return;
      const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `pengeluaran-sm-${weekStart}.xlsx`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setExportOpen(false);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Ekspor gagal. Coba kembali."); } finally { setExporting(false); }
  }
  return <div className="space-y-4"><AsyncStateView isLoading={context.isLoading} isError={context.isError} error={context.error} data={context.data} isEmpty={d => !d.projects.length} onRetry={() => void context.refetch()} emptyTitle="Belum ada konteks keuangan berizin">
    {data => <section className="space-y-3 rounded-xl border bg-surface p-4"><h2 className="font-semibold">Cakupan pengeluaran</h2>
      <Select value={projectId} onValueChange={v => change({ projectId: v ?? undefined, areaId: undefined })}><SelectTrigger aria-label="Project keuangan" className="min-h-11"><SelectValue>{data.projects.find(p => p.id === projectId)?.name ?? "Project tidak tersedia"}</SelectValue></SelectTrigger><SelectContent>{data.projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select>
      <Select value={areaId ?? "ALL"} onValueChange={v => change({ areaId: v === "ALL" ? undefined : v ?? undefined })}><SelectTrigger aria-label="Area keuangan" className="min-h-11"><SelectValue>{areaId ? data.areas.find(a => a.id === areaId)?.name ?? "Area tidak tersedia" : "Semua area berizin"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="ALL">Semua area berizin</SelectItem>{data.areas.filter(a => a.projectId === projectId).map(a => <SelectItem key={a.id} value={a.id}>{a.code} · {a.name}</SelectItem>)}</SelectContent></Select>
      <Select value={category ?? "ALL"} onValueChange={v => change({ category: v === "ALL" ? undefined : v ?? undefined })}><SelectTrigger aria-label="Kategori keuangan" className="min-h-11"><SelectValue>{category ? EXPENSE_CATEGORIES.find(c => c.value === category)?.label : "Semua kategori"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="ALL">Semua kategori</SelectItem>{EXPENSE_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent></Select>
      <div className="flex items-center justify-between gap-2"><Button variant="outline" aria-label="Minggu sebelumnya" onClick={() => shift(-7)}>←</Button><span>{formatIdDate(weekStart)} – {formatIdDate(new Date(Date.parse(weekStart) + 6 * 86400000).toISOString())}</span><Button variant="outline" aria-label="Minggu berikutnya" onClick={() => shift(7)}>→</Button></div>
      <Button disabled={!valid} onClick={() => setExportOpen(true)}>Ekspor Excel (.xlsx)</Button>
      {!valid && <p role="alert">Pilihan project/area tidak tersedia untuk akun ini.</p>}
    </section>}
  </AsyncStateView>
  {valid && <><AsyncStateView isLoading={summary.isLoading} isError={summary.isError} error={summary.error} data={summary.data} onRetry={() => void summary.refetch()}>
    {data => <ManagerFinanceSummary data={data} selectedCategory={category} onCategory={value => change({ category: value })} />}
  </AsyncStateView><AsyncStateView isLoading={list.isLoading} isError={list.isError} error={list.error} data={list.data?.data} isEmpty={items => !items.length} onRetry={() => void list.refetch()} emptyTitle="Belum ada transaksi pada cakupan ini">
    {items => <section className="space-y-3">{items.map(item => <article key={item.id} className="space-y-2 rounded-xl border bg-surface p-4"><h3 className="font-semibold">{money(item.amount)} · {item.area.name}</h3><p className="text-sm">{formatIdDate(item.expenseDate)} · {item.supervisor?.name}</p><p className="whitespace-pre-wrap break-words">{item.description}</p>
      <div className="flex flex-wrap gap-2">{(item.proofPhotos?.length ? item.proofPhotos : [{ storedFileId: item.proofStoredFileId, contentPath: item.proofContentPath }]).map((p, i) => <Button key={p.storedFileId} variant="outline" onClick={() => setPreview({ id: p.storedFileId, fileName: `Bukti ${i + 1}`, mimeType: "image/jpeg", contentPath: p.contentPath, sizeBytes: 0, uploadedAt: null })}>Bukti {i + 1}</Button>)}</div>
    </article>)}</section>}
  </AsyncStateView>{list.data && list.data.meta.totalPages > 1 && <div className="flex justify-between gap-2"><Button variant="outline" disabled={!list.data.meta.hasPreviousPage} onClick={() => change({ page: String(page - 1) })}>Sebelumnya</Button><span>{page}/{list.data.meta.totalPages}</span><Button variant="outline" disabled={!list.data.meta.hasNextPage} onClick={() => change({ page: String(page + 1) })}>Berikutnya</Button></div>}</>}
  <ManagerFilePreview file={preview} onClose={() => setPreview(null)} />
  <ManagerDialog open={exportOpen} onOpenChange={setExportOpen}><DialogContent><DialogHeader><DialogTitle>Ekspor pengeluaran</DialogTitle><DialogDescription>{context.data?.projects.find(p => p.id === projectId)?.name} · Minggu {weekStart} · {areaId ? context.data?.areas.find(a => a.id === areaId)?.name : "Semua area berizin"} · {category ? EXPENSE_CATEGORIES.find(c => c.value === category)?.label : "Semua kategori"}. Seluruh transaksi sesuai cakupan, maksimal 5.000 baris; dua sheet mengikuti model client.</DialogDescription></DialogHeader><Button disabled={exporting} onClick={() => void download()}>{exporting ? "Menyiapkan…" : "Unduh Excel"}</Button></DialogContent></ManagerDialog>
  </div>;
}
