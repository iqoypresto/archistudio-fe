"use client";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { ManagerFinanceSummary as Summary } from "./api/manager-finance.api";
import type { ExpenseCategory } from "./types/expense.types";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
const money = (v: string) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(BigInt(v));
export function ManagerFinanceSummary({ data, selectedCategory, onCategory }: { data: Summary; selectedCategory?: ExpenseCategory; onCategory: (category?: ExpenseCategory) => void }) {
  const visible = data.categories.filter(c => BigInt(c.amount) > BigInt(0));
  const stops = visible.map((c, index) => {
    const start = visible.slice(0, index).reduce((sum, item) => sum + item.percentage, 0);
    return `${EXPENSE_CATEGORIES.find(x => x.value === c.category)?.color ?? "#94a3b8"} ${start}% ${start + c.percentage}%`;
  });
  return <Card className="gap-0 py-5"><CardContent className="space-y-5 px-5"><div><h2 className="text-sm font-semibold text-slate-500">Total Pengeluaran · Sesuai Cakupan</h2><p className="mt-0.5 text-[28px] leading-tight font-extrabold tracking-tight">{money(data.totalAmount)}</p><p className="mt-1 text-[13px] font-medium text-slate-500">{data.transactionCount} transaksi · {data.proofPhotoCount} foto bukti</p></div>
    {stops.length ? <div className="mx-auto grid size-44 place-items-center rounded-full" role="img" aria-label="Komposisi pengeluaran menurut kategori" style={{ background: `conic-gradient(${stops.join(", ")})` }}><div className="grid size-28 place-content-center rounded-full bg-white text-center"><span className="text-2xl font-extrabold">{data.transactionCount}</span><span className="text-xs text-slate-500">transaksi</span></div></div> : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Belum ada pengeluaran pada periode dan cakupan ini.</p>}
    <div className="space-y-1">{data.categories.map(c => <Button key={c.category} type="button" variant="ghost" aria-pressed={selectedCategory === c.category} onClick={() => onCategory(selectedCategory === c.category ? undefined : c.category)} className="h-auto w-full justify-between gap-2 px-2 py-2 text-left text-[13px]"><span className="flex min-w-0 items-center gap-2"><span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: EXPENSE_CATEGORIES.find(x => x.value === c.category)?.color }} /><span className="whitespace-normal">{EXPENSE_CATEGORIES.find(x => x.value === c.category)?.label}</span></span><span className="shrink-0 font-bold">{money(c.amount)}<span className="ml-1 font-normal text-slate-500">{c.percentage}%</span></span></Button>)}</div>
    <section className="space-y-2 border-t border-slate-200 pt-4"><h3 className="text-sm font-bold">Rekap per Area</h3>{data.areaBreakdown.map(a => <div key={a.areaId} className="flex items-start justify-between gap-3 rounded-xl bg-slate-50 p-3 text-sm"><div><p className="font-semibold">{a.code} · {a.name}</p><p className="text-xs text-slate-500">{a.transactionCount} transaksi</p></div><p className="shrink-0 font-bold">{money(a.amount)}</p></div>)}</section>
  </CardContent></Card>;
}
