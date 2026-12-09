import { supervisorDateLabel } from "../../../lib/supervisor-date";
import type { ExpenseCategory } from "../types/expense.types";

export const EXPENSE_CATEGORIES: ReadonlyArray<{ value: ExpenseCategory; label: string; color: string }> = [
  { value: "MEAL", label: "Makan", color: "var(--expense-meal)" },
  { value: "TRANSPORT_FUEL", label: "Transportasi / bensin", color: "var(--expense-transport)" },
  { value: "LODGING", label: "Penginapan", color: "var(--expense-lodging)" },
  { value: "MATERIAL_SUPPLIES", label: "Material / perlengkapan", color: "var(--expense-material)" },
  { value: "OTHER", label: "Lainnya", color: "var(--expense-other)" },
];
export const todayJakarta = () => new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());
export function shiftDays(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function mondayOf(value: string): string {
  return shiftDays(value, -((new Date(`${value}T00:00:00Z`).getUTCDay() + 6) % 7));
}
export const rupiah = (value: string | number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(Number(value));
export const expenseDateLabel = supervisorDateLabel;
