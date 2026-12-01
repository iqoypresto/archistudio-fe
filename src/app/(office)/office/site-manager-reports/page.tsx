import { SiteManagerReportHistory } from "@/components/site-manager/report/SiteManagerReportHistory";

export default function OfficeSiteManagerReportsPage() {
  return (
    <section className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Laporan Site Manager</h1>
        <p className="mt-1 text-sm text-muted-foreground">Laporan rutin dan mendesak dari seluruh area.</p>
      </header>
      <SiteManagerReportHistory surface="office" />
    </section>
  );
}
