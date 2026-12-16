import { OfficeSiteManagerReportDetail } from "@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportDetail";
import { OfficeSiteManagerReportHistory } from "@/workspaces/office/features/site-manager-reports/components/OfficeSiteManagerReportHistory";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";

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
  return <OfficeSiteManagerReportDetail reportId={reportId} />;
}
