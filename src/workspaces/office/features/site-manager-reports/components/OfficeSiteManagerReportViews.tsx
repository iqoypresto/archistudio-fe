import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OfficeSiteManagerReportDetail } from "@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportDetail";
import { OfficeSiteManagerReportHistory } from "@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportHistory";
import { buttonVariants } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { cn } from "@/shared/lib/cn";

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
      <OfficeSiteManagerReportHistory />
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
      <OfficeSiteManagerReportDetail reportId={reportId} />
    </div>
  );
}
