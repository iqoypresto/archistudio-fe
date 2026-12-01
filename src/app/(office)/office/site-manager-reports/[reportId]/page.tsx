import Link from "next/link";
import { SiteManagerReportDetail } from "@/components/site-manager/report/SiteManagerReportDetail";
import { Button } from "@/components/ui/button";

export default async function OfficeSiteManagerReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return (
    <section className="mx-auto max-w-4xl space-y-4">
      <Button asChild variant="outline"><Link href="/office/site-manager-reports">Kembali ke daftar</Link></Button>
      <SiteManagerReportDetail reportId={reportId} surface="office" />
    </section>
  );
}
