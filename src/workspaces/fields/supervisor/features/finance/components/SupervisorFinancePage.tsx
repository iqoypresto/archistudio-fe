"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { buttonVariants } from "@/shared/components/ui/button";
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
    <div className="space-y-5 tabular-nums">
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
        <label htmlFor="expense-context" className="text-sm font-medium">Konteks pengeluaran</label>
        <Select value={selected?.area.id ?? ""} onValueChange={value => { if (value) navigation.setArea(value); }}>
          <SelectTrigger id="expense-context" className="h-auto min-h-12 text-base"><SelectValue>{selected ? `${selected.project.name} / ${selected.area.name}` : "Pilih konteks"}</SelectValue></SelectTrigger>
          <SelectContent className="supervisor-ui" alignItemWithTrigger={false}>
            {options.map(item => <SelectItem key={item.area.id} value={item.area.id}>{item.project.name} / {item.area.name}{item.area.id === context.active?.area.id ? " (aktif)" : " (riwayat)"}</SelectItem>)}
          </SelectContent>
        </Select>
      </div> : null}
      {context.active ? <Link href="/fields/supervisor/finance/new" className={buttonVariants({ className: "min-h-12 w-full gap-2 text-base" })}><Plus className="size-5" />Catat Pengeluaran</Link>
        : <p role="status" className="rounded-xl border border-border p-4 text-base text-text-secondary">Tidak ada penugasan aktif. Anda tetap dapat membaca riwayat pengeluaran.</p>}
      {selected && selected.area.id !== context.active?.area.id && <p className="text-sm text-text-secondary">Konteks riwayat. Pengeluaran baru selalu mengikuti penugasan aktif.</p>}
    </div>
    {selected ? <ExpenseSummaryAndHistory context={selected} navigation={navigation} />
      : <p className="py-8 text-center text-text-secondary">Belum ada pengeluaran yang dapat ditampilkan.</p>}
  </>;
}
