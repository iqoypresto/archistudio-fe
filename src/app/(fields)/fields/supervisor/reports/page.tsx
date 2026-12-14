import { Suspense } from "react";
import type { Metadata } from "next";
import { SupervisorReportObligationsContent } from "@/workspaces/fields/supervisor/features/reports/components/obligations/SupervisorReportObligationsContent";
import { SupervisorRouteLoading } from "@/workspaces/fields/supervisor/shell/SupervisorRouteLoading";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan | ArchiStudio Lapangan",
};

export default function SupervisorReportsPage() {
  return (
    <Suspense fallback={<SupervisorRouteLoading />}>
      <SupervisorReportObligationsContent />
    </Suspense>
  );
}
