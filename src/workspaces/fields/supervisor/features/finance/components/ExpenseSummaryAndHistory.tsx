"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import { useExpenseListQuery, useExpenseSummaryQuery } from "../hooks/expense.hooks";
import type { useExpenseNavigation } from "../hooks/use-expense-navigation";
import type { ExpenseContextItem } from "../types/expense-context.types";
import { expenseDateLabel, mondayOf, shiftDays, todayJakarta } from "../lib/expense.utils";
import { ExpenseSummaryCard } from "./ExpenseSummaryCard";
import { ExpenseHistoryList } from "./ExpenseHistoryList";

export function ExpenseSummaryAndHistory({ context, navigation }: {
  context: ExpenseContextItem; navigation: ReturnType<typeof useExpenseNavigation>;
}) {
  const { weekStart, page } = navigation;
  const list = useExpenseListQuery(context.project.id, context.area.id, weekStart, page);
  const summary = useExpenseSummaryQuery(context.project.id, context.area.id, weekStart);
  return <div className="space-y-5">
    <div className="flex items-center justify-between gap-2">
      <Button type="button" variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => navigation.setWeek(shiftDays(weekStart, -7))}><ChevronLeft className="size-5" /></Button>
      <p className="text-center text-sm font-medium">{expenseDateLabel(weekStart)}<span className="block text-text-secondary">sampai {expenseDateLabel(shiftDays(weekStart, 6))}</span></p>
      <Button type="button" variant="outline" size="icon" aria-label="Minggu berikutnya" disabled={weekStart >= mondayOf(todayJakarta())} onClick={() => navigation.setWeek(shiftDays(weekStart, 7))}><ChevronRight className="size-5" /></Button>
    </div>
    <AsyncStateView isPlaceholderData={summary.isPlaceholderData} isFetching={summary.isFetching} isLoading={summary.isLoading} isError={summary.isError} error={summary.error} data={summary.data}
      onRetry={() => void summary.refetch()} loadingFallback={<SupervisorContentSkeleton variant="summary" />}>
      {data => <ExpenseSummaryCard summary={data} currentWeek={weekStart === mondayOf(todayJakarta())} />}
    </AsyncStateView>
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Riwayat Pengeluaran</h2>
      <AsyncStateView isPlaceholderData={list.isPlaceholderData} isFetching={list.isFetching} isLoading={list.isLoading} isError={list.isError} error={list.error} data={list.data}
        isEmpty={result => result.data.length === 0} onRetry={() => void list.refetch()}
        loadingFallback={<SupervisorContentSkeleton variant="history" />}
        emptyTitle="Belum ada pengeluaran" emptyDescription="Tidak ada transaksi untuk area dan minggu yang dipilih.">
        {result => <ExpenseHistoryList key={`${context.area.id}:${weekStart}`} result={result} onPageChange={navigation.setPage} updating={list.isFetching} />}
      </AsyncStateView>
    </section>
  </div>;
}
