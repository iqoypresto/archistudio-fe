"use client";
import type { ChangeEvent, Ref } from "react";
import { Input } from "@/shared/components/ui/input";
import { expenseAmountCaret, formatExpenseAmount, normalizeExpenseAmount } from "../lib/expense-amount";

export function ExpenseAmountInput({ value, onChange, onBlur, invalid, inputRef }: {
  value: string; onChange: (value: string) => void; onBlur: () => void; invalid: boolean; inputRef?: Ref<HTMLInputElement>;
}) {
  function change(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const digits = normalizeExpenseAmount(input.value);
    if (digits === null) return;
    const precedingDigits = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
    onChange(digits);
    const caret = expenseAmountCaret(formatExpenseAmount(digits), precedingDigits);
    requestAnimationFrame(() => { if (document.activeElement === input) input.setSelectionRange(caret, caret); });
  }
  return <div className="spv-expense-amount-input"><span aria-hidden="true">Rp</span><Input ref={inputRef} id="expense-amount" name="amount" type="text" inputMode="numeric" autoComplete="off"
    value={formatExpenseAmount(value)} onChange={change} onBlur={onBlur} placeholder="Contoh: 50.000"
    aria-invalid={invalid} aria-describedby={invalid ? "expense-amount-error" : undefined}
    className="spv-touch spv-text-body tabular-nums" /></div>;
}
