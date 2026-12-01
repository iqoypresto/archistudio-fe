import { ReportDetailContent } from "@/components/office/report/ReportDetailContent";
export default async function Page({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return <ReportDetailContent reportId={reportId} backHref="/site-manager/supervisor-reports" surface="field" />;
}
