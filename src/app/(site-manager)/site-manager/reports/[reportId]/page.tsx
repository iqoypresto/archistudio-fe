import { SiteManagerReportDetail } from "@/components/site-manager/report/SiteManagerReportDetail";

export default async function SiteManagerReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return <SiteManagerReportDetail reportId={reportId} />;
}
