import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteManagerReportDetail } from "@/components/site-manager/report/SiteManagerReportDetail";
import { SiteManagerReportHistory } from "@/components/site-manager/report/SiteManagerReportHistory";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { cn } from "@/lib/utils";

export function OfficeSiteManagerReportListView() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Laporan Site Manager"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Site Manager"
            description="Daftar laporan rutin dan mendesak yang dikirim oleh Site Manager dari seluruh area proyek."
          />
        }
      />
      <SiteManagerReportHistory surface="office" />
    </div>
  );
}

export function OfficeSiteManagerReportDetailView({ reportId }: { reportId: string }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Detail Laporan Site Manager"
        action={
          <Link
            href="/office/site-manager-reports"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10 gap-1.5 text-xs sm:h-9")}
          >
            <ArrowLeft className="size-3.5" /> Kembali ke Daftar
          </Link>
        }
      />
      <SiteManagerReportDetail reportId={reportId} surface="office" />
    </div>
  );
}
