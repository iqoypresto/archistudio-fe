"use client";
import Link from "next/link";
import { Plus, Undo2, WalletCards } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { useExpenseListQuery, useExpenseSummaryQuery } from "../hooks/expense.hooks";
import type { useExpenseNavigation } from "../hooks/use-expense-navigation";
import type { ExpenseContextItem } from "../types/expense-context.types";
import { mondayOf, todayJakarta } from "../lib/expense.utils";
import { expenseWeekRange } from "../lib/expense-period.utils";
import { ExpenseSummaryCard } from "./ExpenseSummaryCard";
import { ExpenseHistoryList } from "./ExpenseHistoryList";
import { ExpensePeriodPicker } from "./ExpensePeriodPicker";

export function ExpenseSummaryAndHistory({ context, navigation, canCreate }: {
  context: ExpenseContextItem; navigation: ReturnType<typeof useExpenseNavigation>; canCreate: boolean;
}) {
  const { weekStart, page } = navigation;
  const list = useExpenseListQuery(context.project.id, context.area.id, weekStart, page);
  const summary = useExpenseSummaryQuery(context.project.id, context.area.id, weekStart);
  const currentWeek = weekStart === mondayOf(todayJakarta());
  return <div className="spv-finance-sections">
    <section className="spv-finance-summary" aria-label="Ringkasan pengeluaran">
      <div className="spv-finance-summary-heading"><div><h2>Total Pengeluaran</h2><p>{expenseWeekRange(weekStart)}</p></div>
        <ExpensePeriodPicker key={context.area.id} projectId={context.project.id} areaId={context.area.id} week={weekStart} onSelect={navigation.setWeek} /></div>
      {!currentWeek && <Button variant="outline" className="spv-finance-current" onClick={() => navigation.setWeek(mondayOf(todayJakarta()))}><Undo2 />Kembali ke Minggu Ini</Button>}
      <AsyncStateView skeleton="summary" isPlaceholderData={summary.isPlaceholderData} isFetching={summary.isFetching} isLoading={summary.isLoading} isError={summary.isError} error={summary.error} data={summary.data} onRetry={() => void summary.refetch()}>
        {data => <ExpenseSummaryCard summary={data} currentWeek={currentWeek} />}
      </AsyncStateView>
    </section>
    {canCreate && <Link href="/fields/supervisor/finance/new" className={buttonVariants({ className: "spv-finance-create spv-touch w-full gap-2" })}><Plus />Catat Pengeluaran</Link>}
    <section className="space-y-4"><h2 className="spv-finance-history-title">Riwayat Pengeluaran</h2>
      <AsyncStateView skeleton="expenses" isPlaceholderData={list.isPlaceholderData} isFetching={list.isFetching} isLoading={list.isLoading} isError={list.isError} error={list.error} data={list.data}
        onRetry={() => void list.refetch()}>
        {result => result.data.length ? <ExpenseHistoryList key={`${context.area.id}:${weekStart}`} result={result} onPageChange={navigation.setPage} updating={list.isFetching} />
          : <div className="spv-finance-empty"><WalletCards aria-hidden="true" /><p>Belum ada catatan pengeluaran untuk area dan minggu ini.</p></div>}
      </AsyncStateView>
    </section>
  </div>;
}
