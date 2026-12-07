import type { Metadata } from "next";
import { ReportDetailContent } from "@/workspaces/office/features/daily-reports/components/ReportDetailContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Laporan | ArchiStudio Office",
};

export default async function OfficeReportDetailPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
  return <ReportDetailContent reportId={reportId} backHref="/office/reports" />;
}
