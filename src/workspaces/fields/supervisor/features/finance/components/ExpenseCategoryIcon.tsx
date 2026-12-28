import { BedDouble, CarFront, Package, ReceiptText, Soup } from "lucide-react";
import { EXPENSE_CATEGORIES } from "../lib/expense.utils";
import type { ExpenseCategory } from "../types/expense.types";
const icons = { MEAL: Soup, TRANSPORT_FUEL: CarFront, LODGING: BedDouble, MATERIAL_SUPPLIES: Package, OTHER: ReceiptText };
export function ExpenseCategoryIcon({ category }: { category: ExpenseCategory }) {
  const Icon = icons[category];
  return <span className="spv-expense-category-icon" style={{ color: EXPENSE_CATEGORIES.find(item => item.value === category)?.color }} aria-hidden="true"><Icon /></span>;
}
