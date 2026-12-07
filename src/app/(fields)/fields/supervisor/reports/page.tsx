import { Suspense } from "react";
import type { Metadata } from "next";
import { SupervisorReportObligationsContent } from "@/workspaces/fields/supervisor/features/reports/components/obligations/SupervisorReportObligationsContent";
import { Skeleton } from "@/shared/components/ui/skeleton";

export const instant = false;

export const metadata: Metadata = {
  title: "Laporan | ArchiStudio Lapangan",
};

export default function SupervisorReportsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <SupervisorReportObligationsContent />
    </Suspense>
  );
}
