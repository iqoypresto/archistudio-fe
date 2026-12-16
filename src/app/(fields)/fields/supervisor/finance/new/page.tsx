import type { Metadata } from "next";
import { SupervisorExpenseNewPage } from "@/workspaces/fields/supervisor/features/finance/components/SupervisorExpenseNewPage";

export const metadata: Metadata = { title: "Pengeluaran Baru" };

export default function Page() {
  return <SupervisorExpenseNewPage />;
}
