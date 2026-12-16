"use client";
import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/shared/components/ui/drawer";
import { SupervisorAsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorPagination } from "@/workspaces/fields/supervisor/components/SupervisorPagination";
import { useSupervisorAccountBack } from "@/workspaces/fields/supervisor/hooks/use-supervisor-account-back";
import { useExpensePeriodsQuery } from "../hooks/expense.hooks";
import { expenseMonthOptions, expenseWeekLabel, expenseWeekRange } from "../lib/expense-period.utils";
import { rupiah } from "../lib/expense.utils";

export function ExpensePeriodPicker({ projectId, areaId, week, onSelect }: { projectId: string; areaId: string; week: string; onSelect: (week: string) => void }) {
  const [open, setOpen] = useState(false), [month, setMonth] = useState(""), [page, setPage] = useState(1);
  const query = useExpensePeriodsQuery(projectId, areaId, page, month, open);
  const release = useSupervisorAccountBack(open, () => setOpen(false));
  async function select(value: string) { await release(); setOpen(false); onSelect(value); }
  return <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
    <DrawerTrigger render={<Button variant="outline" className="spv-finance-period-trigger" />} aria-label="Pilih periode minggu">{expenseWeekLabel(week)}<ChevronDown aria-hidden="true" /></DrawerTrigger>
    <DrawerContent className="supervisor-ui spv-finance-period-drawer">
      <div className="spv-finance-period-heading"><DrawerTitle>Pilih Periode Minggu</DrawerTitle><DrawerClose render={<Button size="icon" variant="outline" />} aria-label="Tutup periode minggu"><X /></DrawerClose></div>
      <DrawerDescription className="sr-only">Pilih minggu untuk melihat total dan riwayat pengeluaran area ini.</DrawerDescription>
      <div className="spv-finance-months" aria-label="Filter bulan">
        {[{ value: "", label: "Semua" }, ...expenseMonthOptions(query.data?.earliestWeek ?? null)].map(option => <Button key={option.value} variant={month === option.value ? "default" : "outline"} aria-pressed={month === option.value} onClick={() => { setMonth(option.value); setPage(1); }}>{option.label}</Button>)}
      </div>
      <div className="spv-finance-period-results">
        <SupervisorAsyncStateView skeleton="periods" isPlaceholderData={query.isPlaceholderData} isLoading={query.isLoading} isFetching={query.isFetching} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()} isEmpty={result => !result.data.length} emptyTitle="Tidak ada periode" emptyDescription="Belum ada periode pada bulan ini.">
          {result => <><ul className="spv-finance-period-list">{result.data.map(item => <li key={item.weekStart}><Button variant="outline" className="spv-finance-period-option" aria-pressed={week === item.weekStart} onClick={() => void select(item.weekStart)}><span><strong>{expenseWeekLabel(item.weekStart)}</strong><span>{expenseWeekRange(item.weekStart)}</span></span><strong>{rupiah(item.totalAmount)}</strong>{week === item.weekStart && <Check aria-hidden="true" />}</Button></li>)}</ul><SupervisorPagination meta={result.meta} onPageChange={setPage} isUpdating={query.isFetching} /></>}
        </SupervisorAsyncStateView>
      </div>
    </DrawerContent>
  </Drawer>;
}
