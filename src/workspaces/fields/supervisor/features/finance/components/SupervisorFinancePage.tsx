"use client";

import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { ExpenseProjectContext } from "./ExpenseProjectContext";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import { useExpenseContextQuery } from "../hooks/expense.hooks";
import { useExpenseNavigation } from "../hooks/use-expense-navigation";
import type { ExpenseContext } from "../types/expense-context.types";
import { ExpenseSummaryAndHistory } from "./ExpenseSummaryAndHistory";

export function SupervisorFinancePage() {
  const query = useExpenseContextQuery();
  return <SupervisorPageLayout headerContent={<SupervisorPageTitle>Laporan Keuangan</SupervisorPageTitle>}>
    <div className="space-y-4 tabular-nums">
      <AsyncStateView isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data}
        onRetry={() => void query.refetch()} loadingFallback={<SupervisorContentSkeleton variant="finance" />}>
        {context => <FinanceContent context={context} />}
      </AsyncStateView>
    </div>
  </SupervisorPageLayout>;
}

function FinanceContent({ context }: { context: ExpenseContext }) {
  const navigation = useExpenseNavigation();
  const options = [...(context.active ? [context.active] : []), ...context.history];
  const selected = navigation.areaId ? options.find(item => item.area.id === navigation.areaId) : options[0];
  return <>
    <div className="space-y-3">
      {selected && <ExpenseProjectContext context={selected} active={selected.area.id === context.active?.area.id} />}
      {options.length > 1 ? <div className="space-y-2">
        <label htmlFor="expense-context" className="spv-text-label font-medium">Konteks pengeluaran</label>
        <Select value={selected?.area.id ?? ""} onValueChange={value => { if (value) navigation.setArea(value); }}>
          <SelectTrigger id="expense-context" className="h-auto min-w-0 spv-touch py-2 spv-text-body *:data-[slot=select-value]:line-clamp-2"><SelectValue>{selected ? `${selected.project.name} / ${selected.area.name}` : "Pilih konteks"}</SelectValue></SelectTrigger>
          <SelectContent className="supervisor-ui" alignItemWithTrigger={false}>
            {options.map(item => <SelectItem key={item.area.id} value={item.area.id}>{item.project.name} / {item.area.name}{item.area.id === context.active?.area.id ? " (aktif)" : " (riwayat)"}</SelectItem>)}
          </SelectContent>
        </Select>
      </div> : null}
      {!context.active && (
        <p role="status" className="spv-radius-control border border-border p-4 spv-text-body text-text-secondary">
          {context.preparing
            ? `Proyek ${context.preparing.project.name} masih berstatus Persiapan. Pengeluaran baru dibuka setelah Owner mengubah status menjadi Berjalan.`
            : "Tidak ada penugasan aktif. Anda tetap dapat membaca riwayat pengeluaran."}
        </p>
      )}
      {selected && selected.area.id !== context.active?.area.id && <p className="spv-text-label text-text-secondary">Konteks riwayat. Pengeluaran baru selalu mengikuti penugasan aktif.</p>}
    </div>
    {selected ? <ExpenseSummaryAndHistory context={selected} navigation={navigation} canCreate={Boolean(context.active)} />
      : !context.preparing && <p className="py-8 text-center text-text-secondary">Belum ada pengeluaran yang dapat ditampilkan.</p>}
  </>;
}
