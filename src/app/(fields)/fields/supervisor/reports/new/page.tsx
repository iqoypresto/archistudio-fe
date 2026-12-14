import { Suspense } from "react";
import type { Metadata } from "next";
import { SupervisorDailyReportFormShell } from "@/workspaces/fields/supervisor/features/reports/components/editor/SupervisorDailyReportFormShell";
import { SupervisorRouteLoading } from "@/workspaces/fields/supervisor/shell/SupervisorRouteLoading";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan Baru | ArchiStudio Lapangan",
};

export default function NewSupervisorReportPage() {
  return (
    <Suspense fallback={<SupervisorRouteLoading />}>
      <SupervisorDailyReportFormShell />
    </Suspense>
  );
}
