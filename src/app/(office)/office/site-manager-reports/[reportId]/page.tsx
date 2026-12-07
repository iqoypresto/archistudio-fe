import type { Metadata } from "next";
import { OfficeSiteManagerReportDetailView } from "@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportViews";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Laporan Site Manager | ArchiStudio Office",
};

export default async function OfficeSiteManagerReportDetailPage({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
  return <OfficeSiteManagerReportDetailView reportId={reportId} />;
}
