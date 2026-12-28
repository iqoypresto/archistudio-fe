"use client";

import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { useExpenseContextQuery } from "../hooks/expense.hooks";
import { useExpenseForm } from "../hooks/use-expense-form";
import type { ExpenseContext } from "../types/expense-context.types";
import { ExpenseFormCard } from "./ExpenseFormCard";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";

export function SupervisorExpenseNewPage() {
  const query = useExpenseContextQuery();
  const preparingProject = query.data && !query.data.active ? query.data.preparing?.project : null;
  return <AsyncStateView isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data}
    onRetry={() => void query.refetch()} isEmpty={context => !context.active}
    emptyTitle={preparingProject ? "Proyek masih berstatus Persiapan" : "Tidak ada penugasan aktif"}
    emptyDescription={preparingProject
      ? `Proyek ${preparingProject.name} masih berstatus Persiapan. Pengeluaran baru dibuka setelah Owner mengubah status menjadi Berjalan.`
      : "Pengeluaran baru memerlukan area aktif pada project yang berjalan. Riwayat tetap tersedia di halaman keuangan."}
    loadingFallback={<SupervisorContentSkeleton variant="expense-form" />}>
    {context => <ExpenseNewContent active={context.active} />}
  </AsyncStateView>;
}

function ExpenseNewContent({ active }: { active: ExpenseContext["active"] }) {
  const editor = useExpenseForm(active);
  return active ? <ExpenseFormCard active={active} editor={editor} /> : null;
}
