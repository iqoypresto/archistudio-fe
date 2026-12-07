import type { Metadata } from "next";
import { PeriodPdfExportContent } from "@/workspaces/office/features/daily-reports/components/PeriodPdfExportContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Rekap Laporan Bulanan | ArchiStudio Office",
};

export default async function ProjectMonthlyReportsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <PeriodPdfExportContent projectId={projectId} mode="monthly" />;
}
