"use client";
import { useRef, useState } from "react";
import { Check, ChevronDown, ListFilter, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../shell/ManagerSelect";
import { ManagerFilterReset } from "../../shell/ManagerFilterReset";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "../../shell/use-manager-overlay-back";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import { financeColor } from "./manager-finance-display";
import type { ManagerFinanceSummary, ManagerFinanceScope } from "./api/manager-finance.api";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru", short: "Terbaru" },
  { value: "oldest", label: "Terlama", short: "Terlama" },
  { value: "highest", label: "Nominal terbesar", short: "Nominal Terbesar" },
] as const;

export function ManagerFinanceFilters({ data, scope, onChange }: { data?: ManagerFinanceSummary; scope: ManagerFinanceScope; onChange: (values: Record<string, string | undefined>) => void }) {
  const [mode, setMode] = useState<"area" | "filter">("area");
  const [open, setOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState<string | undefined>(scope.category);
  const [draftSort, setDraftSort] = useState<string>(scope.sortBy ?? "newest");
  const [pending, setPending] = useState(false);
  const acting = useRef(false);
  useManagerOverlayBack(open, () => setOpen(false));

  const selectedArea = data?.areaBreakdown.find(area => area.areaId === scope.areaId);
  const areaLabel = selectedArea?.name ?? (scope.areaId ? "Area tidak ditemukan" : "Semua Area");
  const areaCount = selectedArea ? selectedArea.transactionCount : data?.transactionCount;
  const activeSort = scope.sortBy && scope.sortBy !== "newest" ? scope.sortBy : undefined;
  const activeFilterCount = (scope.category ? 1 : 0) + (activeSort ? 1 : 0);

  async function apply(values: Record<string, string | undefined>) {
    if (acting.current) return;
    acting.current = true;
    setPending(true);
    try {
      await closeManagerOverlayBeforeNavigation();
      setOpen(false);
      onChange(values);
    } finally {
      acting.current = false;
      setPending(false);
    }
  }

  function openMode(next: "area" | "filter") {
    setMode(next);
    if (next === "filter") {
      setDraftCategory(scope.category);
      setDraftSort(scope.sortBy ?? "newest");
    }
    setOpen(true);
  }

  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle swipeDirection="down">
    <div className="manager-finance-toolbar">
      <DrawerTrigger render={<Button type="button" variant="outline" className="manager-finance-filter-trigger" />}
        data-filter-active={Boolean(scope.areaId)} aria-label={`Filter area: ${areaLabel}`} onClick={() => openMode("area")}>
        <ListFilter aria-hidden />
        <span className="manager-finance-filter-label">{areaLabel}</span>
        {areaCount !== undefined && <span className="manager-finance-count-badge">{areaCount}</span>}
        <ChevronDown aria-hidden />
      </DrawerTrigger>
      <DrawerTrigger render={<Button type="button" variant="outline" className="manager-finance-filter-trigger" />}
        data-filter-active={activeFilterCount > 0} aria-label={activeFilterCount > 0 ? `Filter dan urutan (${activeFilterCount} aktif)` : "Filter dan urutan"} onClick={() => openMode("filter")}>
        <SlidersHorizontal aria-hidden />
        <span className="manager-finance-filter-label">Filter</span>
        {activeFilterCount > 0 && <span className="manager-finance-count-badge is-accent">{activeFilterCount}</span>}
      </DrawerTrigger>
    </div>
    <DrawerContent className="site-manager-portal manager-filter-sheet manager-finance-filter-sheet" overlayClassName="manager-filter-overlay">
      <div className="manager-filter-heading">
        <DrawerTitle>{mode === "area" ? "Filter Area" : "Filter & Urutkan"}</DrawerTitle>
        <DrawerClose render={<Button type="button" variant="ghost" size="icon" />} aria-label="Tutup filter transaksi"><X aria-hidden /></DrawerClose>
      </div>
      <DrawerDescription>{mode === "area" ? "Pilih area untuk membatasi daftar transaksi minggu ini." : "Atur urutan dan kategori transaksi, lalu tekan Terapkan."}</DrawerDescription>
      {mode === "area" ? <>
        <div className="manager-filter-options manager-finance-filter-options" aria-label="Pilihan area transaksi">
          <Button type="button" variant="outline" aria-pressed={!scope.areaId} disabled={pending} onClick={() => void apply({ areaId: undefined })}>
            <span className="manager-finance-option-main">Semua Area</span>
            <span className="manager-finance-option-end">{data && <span className="manager-finance-count-badge">{data.transactionCount}</span>}{!scope.areaId && <Check aria-hidden />}</span>
          </Button>
          {data?.areaBreakdown.map(area => <Button key={area.areaId} type="button" variant="outline" aria-pressed={scope.areaId === area.areaId} disabled={pending} onClick={() => void apply({ areaId: area.areaId })}>
            <span className="manager-finance-option-main">{area.name}</span>
            <span className="manager-finance-option-end"><span className="manager-finance-count-badge">{area.transactionCount}</span>{scope.areaId === area.areaId && <Check aria-hidden />}</span>
          </Button>)}
        </div>
        <div className="manager-filter-footer"><ManagerFilterReset label="Reset Area" disabled={pending || !scope.areaId} onClick={() => void apply({ areaId: undefined })} /></div>
      </> : <>
        <div className="manager-finance-filter-body">
          <fieldset className="manager-finance-filter-group">
            <legend>Urutkan</legend>
            <div className="manager-finance-sort-pills">{SORT_OPTIONS.map(option => <Button key={option.value} type="button" variant="outline" aria-label={option.label} aria-pressed={draftSort === option.value} disabled={pending} onClick={() => setDraftSort(option.value)}>{option.short}</Button>)}</div>
          </fieldset>
          <fieldset className="manager-finance-filter-group">
            <legend>Kategori</legend>
            <div className="manager-finance-category-grid">
              <Button type="button" variant="outline" aria-pressed={!draftCategory} disabled={pending} onClick={() => setDraftCategory(undefined)}>Semua</Button>
              {EXPENSE_CATEGORIES.map(category => <Button key={category.value} type="button" variant="outline" aria-pressed={draftCategory === category.value} disabled={pending} onClick={() => setDraftCategory(category.value)}>
                <span className="manager-finance-cat-dot" style={{ background: financeColor(category.value) }} aria-hidden="true" />
                <span>{category.label}</span>
              </Button>)}
            </div>
          </fieldset>
        </div>
        <div className="manager-filter-footer manager-finance-filter-actions">
          <ManagerFilterReset label="Reset" disabled={pending || (!draftCategory && draftSort === "newest")} onClick={() => { setDraftCategory(undefined); setDraftSort("newest"); }} />
          <Button type="button" className="manager-finance-filter-apply" disabled={pending} onClick={() => void apply({ category: draftCategory, sortBy: draftSort })}>Terapkan</Button>
        </div>
      </>}
    </DrawerContent>
  </Drawer>;
}

export function ManagerFinanceSort({ value = "newest", onChange }: { value?: string; onChange: (value: string) => void }) {
  return <Select value={value} onValueChange={next => { if (next) onChange(next); }}>
    <SelectTrigger aria-label="Urutan transaksi"><SelectValue>{SORT_OPTIONS.find(o => o.value === value)?.label}</SelectValue></SelectTrigger>
    <SelectContent className="manager-finance-select">{SORT_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
  </Select>;
}
