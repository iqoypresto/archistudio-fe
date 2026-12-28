"use client";

import Link from "next/link";
import { SupervisorDatePicker } from "@/workspaces/fields/supervisor/components/SupervisorDatePicker";
import { Controller, useWatch } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { ExpenseProofPicker } from "./ExpenseProofPicker";
import { ExpenseAmountInput } from "./ExpenseAmountInput";
import { ExpenseCategoryIcon } from "./ExpenseCategoryIcon";
import { ExpenseProjectContext } from "./ExpenseProjectContext";
import { ExpenseSubmissionDialog } from "./ExpenseSubmissionDialog";
import { ExpenseExitDialog } from "./ExpenseExitDialog";
import type { ExpenseContext } from "../types/expense-context.types";
import type { useExpenseForm } from "../hooks/use-expense-form";
import { EXPENSE_CATEGORIES, todayJakarta } from "../lib/expense.utils";

export function ExpenseFormCard({ active, editor }: {
  active: NonNullable<ExpenseContext["active"]>; editor: ReturnType<typeof useExpenseForm>;
}) {
  const { form, proofEditor, progress, isPending, onSubmit } = editor;
  const errors = form.formState.errors;
  const expenseDate = useWatch({ control: form.control, name: "expenseDate" });
  return <form onSubmit={onSubmit} className="spv-expense-form w-full min-w-0 max-w-full space-y-5 px-2 pb-5 [overflow-wrap:anywhere]">
    <ExpenseProjectContext context={active} />
    <fieldset disabled={isPending} className="min-w-0 space-y-5 disabled:opacity-70">
      <div className="space-y-2"><Label htmlFor="expense-category">Kategori</Label>
        <Controller control={form.control} name="category" render={({ field }) => <Select value={field.value} onValueChange={value => { if (value) field.onChange(value); }}>
          <SelectTrigger id="expense-category" className="spv-touch spv-text-body"><SelectValue><span className="spv-expense-category-option"><ExpenseCategoryIcon category={field.value} /><span>{EXPENSE_CATEGORIES.find(item => item.value === field.value)?.label}</span></span></SelectValue></SelectTrigger>
          <SelectContent className="supervisor-ui" alignItemWithTrigger={false}>{EXPENSE_CATEGORIES.map(item => <SelectItem key={item.value} value={item.value}><span className="spv-expense-category-option"><ExpenseCategoryIcon category={item.value} /><span>{item.label}</span></span></SelectItem>)}</SelectContent>
        </Select>} />
      </div>
      <div className="space-y-2"><Label htmlFor="expense-date">Tanggal Pengeluaran</Label>
        <Controller control={form.control} name="expenseDate" render={({ field }) => <SupervisorDatePicker id="expense-date" label="Tanggal pengeluaran" value={field.value} onChange={field.onChange} min={active.startsOn} max={active.endsOn && active.endsOn < todayJakarta() ? active.endsOn : todayJakarta()} invalid={Boolean(errors.expenseDate)} />} />
        {errors.expenseDate && <p role="alert" className="spv-text-label text-status-danger-fg">{errors.expenseDate.message}</p>}
      </div>
      <div className="space-y-2"><Label htmlFor="expense-amount">Nominal (Rp)</Label>
        <Controller control={form.control} name="amount" render={({ field }) => <ExpenseAmountInput inputRef={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.amount)} />} />
        {errors.amount && <p id="expense-amount-error" role="alert" className="spv-text-label text-status-danger-fg">{errors.amount.message}</p>}
      </div>
      <div className="space-y-2"><Label htmlFor="expense-description">Keterangan</Label>
        <Textarea id="expense-description" rows={4} maxLength={2000} placeholder="Jelaskan keperluan pengeluaran" aria-invalid={Boolean(errors.description)} className="spv-text-body" {...form.register("description")} />
        {errors.description && <p role="alert" className="spv-text-label text-status-danger-fg">{errors.description.message}</p>}
      </div>
      <ExpenseProofPicker editor={proofEditor} disabled={isPending} expenseDate={expenseDate} />
    </fieldset>
    <div className="flex gap-3 border-t border-border pt-4">
      <Button type="button" nativeButton={false} variant="outline" disabled={isPending} render={<Link href="/fields/supervisor/finance" />} className="flex-1">Batal</Button>
      <Button type="submit" disabled={isPending || proofEditor.status !== "ready"} className="spv-touch flex-1 px-2 spv-text-label">{isPending ? "Menyimpan…" : "Tinjau & Simpan"}</Button>
    </div>
    <ExpenseSubmissionDialog values={editor.reviewValues} active={active} phase={editor.phase} progress={progress} error={editor.submissionError} saveUncertain={editor.saveUncertain} photoCount={proofEditor.items.length}
      onCancel={editor.cancelReview} onConfirm={() => void editor.confirmSubmission()} />
    <ExpenseExitDialog open={Boolean(editor.exit.exitTarget)} onCancel={editor.exit.cancelExit} onLeave={editor.exit.confirmExit} />
  </form>;
}
