import type { Metadata } from "next";
import { SupervisorReportDetailContent } from "@/workspaces/fields/supervisor/features/reports/components/detail/SupervisorReportDetailContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Laporan | ArchiStudio Lapangan",
};

export default async function SupervisorReportDetailPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
  return <SupervisorReportDetailContent reportId={reportId} backHref="/fields/supervisor/history" />;
}
