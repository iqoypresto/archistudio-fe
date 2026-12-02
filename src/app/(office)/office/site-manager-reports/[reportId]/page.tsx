import Link from "next/link";
import { SiteManagerReportDetail } from "@/components/site-manager/report/SiteManagerReportDetail";
import { buttonVariants } from "@/components/ui/button";

export default async function OfficeSiteManagerReportDetailPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return (
    <section className="mx-auto max-w-4xl space-y-4">
      <Link href="/office/site-manager-reports" className={buttonVariants({ variant: "outline" })}>Kembali ke daftar</Link>
      <SiteManagerReportDetail reportId={reportId} surface="office" />
    </section>
  );
}
