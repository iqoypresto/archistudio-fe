import type { ExpenseCategory } from "@/workspaces/fields/site-manager/features/finance/types/expense.types";

export const EXPENSE_CATEGORIES: ReadonlyArray<{ value: ExpenseCategory; label: string; color: string }> = [
  { value: "MEAL", label: "Makan", color: "#3b82f6" },
  { value: "TRANSPORT_FUEL", label: "Transportasi / bensin", color: "#14b8a6" },
  { value: "LODGING", label: "Penginapan", color: "#8b5cf6" },
  { value: "MATERIAL_SUPPLIES", label: "Material / perlengkapan", color: "#f59e0b" },
  { value: "OTHER", label: "Lainnya", color: "#94a3b8" },
];
