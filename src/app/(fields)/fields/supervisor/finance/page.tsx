import { Suspense } from "react";
import { SupervisorFinancePage } from "@/workspaces/fields/supervisor/features/finance/components/SupervisorFinancePage";
import { SupervisorRouteLoading } from "@/workspaces/fields/supervisor/shell/SupervisorRouteLoading";
export default function Page() {
  return <Suspense fallback={<SupervisorRouteLoading />}><SupervisorFinancePage /></Suspense>;
}
