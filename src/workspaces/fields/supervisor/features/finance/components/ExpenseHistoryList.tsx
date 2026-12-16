"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SupervisorPagination } from "@/workspaces/fields/supervisor/components/SupervisorPagination";
import type { PaginatedResponse } from "@/core/types/api.types";
import type { ExpenseItem } from "../types/expense.types";
import { EXPENSE_CATEGORIES, expenseDateLabel, rupiah } from "../lib/expense.utils";
import { ExpenseCategoryIcon } from "./ExpenseCategoryIcon";
export function ExpenseHistoryList({ result, onPageChange, updating }: {
  result: PaginatedResponse<ExpenseItem>; onPageChange: (page: number) => void; updating: boolean;
}) {
  return <div className="space-y-4" aria-busy={updating || undefined}>
    <ul className="spv-expense-list">{result.data.map(item => {
      const category = EXPENSE_CATEGORIES.find(entry => entry.value === item.category);
      return <li key={item.id}><Link href={`/fields/supervisor/finance/${item.id}`} aria-label={`Detail pengeluaran ${category?.label}, ${expenseDateLabel(item.expenseDate)}, ${rupiah(item.amount)}`}>
        <ExpenseCategoryIcon category={item.category} /><span><strong>{category?.label}</strong><time dateTime={item.expenseDate}>{expenseDateLabel(item.expenseDate)}</time></span><strong>{rupiah(item.amount)}</strong><ChevronRight aria-hidden="true" />
      </Link></li>;
    })}</ul>
    <SupervisorPagination meta={result.meta} onPageChange={onPageChange} isUpdating={updating} />
  </div>;
}
