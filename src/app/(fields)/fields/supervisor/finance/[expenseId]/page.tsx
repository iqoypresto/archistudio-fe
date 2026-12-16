import type { Metadata } from "next";
import { SupervisorExpenseDetailPage } from "@/workspaces/fields/supervisor/features/finance/components/SupervisorExpenseDetailPage";
export const instant = false;
export const metadata: Metadata = { title: "Detail Pengeluaran | ArchiStudio Lapangan" };
export default async function ExpenseDetailPage({ params }: { params: Promise<{ expenseId: string }> }) {
  const { expenseId } = await params;
  return <SupervisorExpenseDetailPage expenseId={expenseId} />;
}
