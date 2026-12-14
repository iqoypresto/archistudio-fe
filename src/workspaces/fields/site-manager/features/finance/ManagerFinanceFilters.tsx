"use client";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../shell/ManagerSelect";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import type { ManagerFinanceSummary, ManagerFinanceScope } from "./api/manager-finance.api";
export function ManagerFinanceFilters({ data, scope, onChange }: { data?: ManagerFinanceSummary; scope: ManagerFinanceScope; onChange: (values: Record<string, string | undefined>) => void }) {
  return <div className="manager-finance-transaction-filters">
    <div className="manager-finance-chips" aria-label="Filter area transaksi"><Button variant="outline" aria-pressed={!scope.areaId} onClick={() => onChange({ areaId: undefined })}>Semua Area{data ? ` (${data.transactionCount})` : ""}</Button>
      {data?.areaBreakdown.map(area => <Button variant="outline" key={area.areaId} aria-pressed={scope.areaId === area.areaId} onClick={() => onChange({ areaId: area.areaId })}>{area.name} ({area.transactionCount})</Button>)}
    </div>
    <div className="manager-finance-filter-row"><Select value={scope.category ?? "ALL"} onValueChange={value => onChange({ category: value === "ALL" ? undefined : value ?? undefined })}>
      <SelectTrigger aria-label="Kategori pengeluaran"><SelectValue>{EXPENSE_CATEGORIES.find(c => c.value === scope.category)?.label ?? "Semua kategori"}</SelectValue></SelectTrigger>
      <SelectContent className="manager-finance-select"><SelectItem value="ALL">Semua kategori</SelectItem>{EXPENSE_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
    </Select><ManagerFinanceSort value={scope.sortBy} onChange={sortBy => onChange({ sortBy })} /></div>
  </div>;
}
export function ManagerFinanceSort({ value = "newest", onChange }: { value?: string; onChange: (value: string) => void }) {
  const options = [{ value: "newest", label: "Terbaru" }, { value: "oldest", label: "Terlama" }, { value: "highest", label: "Nominal terbesar" }];
  return <Select value={value} onValueChange={next => { if (next) onChange(next); }}><SelectTrigger aria-label="Urutan transaksi"><SelectValue>{options.find(o => o.value === value)?.label}</SelectValue></SelectTrigger>
    <SelectContent className="manager-finance-select">{options.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select>;
}
