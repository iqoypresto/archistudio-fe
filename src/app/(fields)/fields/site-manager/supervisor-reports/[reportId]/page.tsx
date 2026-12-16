import type { Metadata } from "next";
import { SiteManagerSupervisorReportDetail } from "@/workspaces/fields/site-manager/features/supervisor-reports/components/SiteManagerSupervisorReportDetail";

export const metadata: Metadata = { title: "Detail Laporan Supervisor" };

export default async function Page({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return <SiteManagerSupervisorReportDetail reportId={reportId} backHref="/fields/site-manager/supervisor-reports" />;
}
