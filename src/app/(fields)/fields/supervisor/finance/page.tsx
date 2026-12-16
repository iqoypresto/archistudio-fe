import { Suspense } from "react";
import type { Metadata } from "next";
import { SupervisorFinancePage } from "@/workspaces/fields/supervisor/features/finance/components/SupervisorFinancePage";
import { SupervisorRouteLoading } from "@/workspaces/fields/supervisor/shell/SupervisorRouteLoading";

export const metadata: Metadata = { title: "Keuangan" };

export default function Page() {
  return <Suspense fallback={<SupervisorRouteLoading />}><SupervisorFinancePage /></Suspense>;
}
