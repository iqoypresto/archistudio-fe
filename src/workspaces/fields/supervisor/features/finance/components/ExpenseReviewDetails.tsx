import { EXPENSE_CATEGORIES, expenseDateLabel, rupiah } from "../lib/expense.utils";
import type { ExpenseFormValues } from "../schemas/expense.schema";
import type { ExpenseContext } from "../types/expense-context.types";

export function ExpenseReviewDetails({ values, active }: { values: ExpenseFormValues; active: ExpenseContext["active"] }) {
  return <dl className="min-w-0 space-y-4 rounded-xl border border-border bg-canvas p-4 text-sm leading-6">
    <div className="border-b border-border pb-4"><dt className="text-text-secondary">Total pengeluaran</dt>
      <dd className="break-words text-3xl leading-tight font-bold tabular-nums">{rupiah(values.amount)}</dd></div>
    <div><dt className="text-text-secondary">Project aktif</dt><dd className="break-words font-semibold">{active?.project.name}</dd></div>
    <div><dt className="text-text-secondary">Area aktif</dt><dd className="break-words font-semibold">{active?.area.name}</dd></div>
    <div className="grid grid-cols-2 gap-4">
      <div className="min-w-0"><dt className="text-text-secondary">Tanggal</dt><dd className="break-words">{expenseDateLabel(values.expenseDate)}</dd></div>
      <div className="min-w-0"><dt className="text-text-secondary">Kategori</dt><dd className="break-words">{EXPENSE_CATEGORIES.find(item => item.value === values.category)?.label}</dd></div>
    </div>
    <div><dt className="text-text-secondary">Keterangan</dt><dd className="whitespace-pre-wrap break-words">{values.description}</dd></div>
  </dl>;
}
