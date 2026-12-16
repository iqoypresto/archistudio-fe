import type { Metadata } from "next";
import { SiteManagerReportDetail } from "@/workspaces/fields/site-manager/features/reports/components/SiteManagerReportDetail";

export const metadata: Metadata = {
  title: "Detail Laporan",
};

export default async function SiteManagerReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return <SiteManagerReportDetail reportId={reportId} />;
}
