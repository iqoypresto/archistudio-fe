import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorContentSkeleton } from "../../../components/SupervisorContentSkeleton";
import type { DailyReportListItem } from "@/workspaces/fields/supervisor/features/reports/types/report.types";

function formatReportDate(reportDate: string): string {
  const date = new Date(`${reportDate}T12:00:00+07:00`);
  if (Number.isNaN(date.getTime())) return reportDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function ReportCard({ report }: { report: DailyReportListItem }) {
  return (
    <Link
      href={`/fields/supervisor/reports/${report.id}`}
      className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--project-action) focus-visible:ring-offset-2"
    >
      <Card
        size="sm"
        className="h-full gap-1 rounded-xl border border-(--project-border) bg-(--project-surface) py-0 text-left shadow-none ring-0 transition-colors hover:border-(--project-action) hover:bg-(--project-canvas)"
      >
        <CardContent className="flex min-h-13 flex-col justify-center gap-1 p-3">
          <span className="text-xs leading-4 text-(--project-text-secondary)">
            {formatReportDate(report.reportDate)}
          </span>
          <span className="line-clamp-2 text-sm font-semibold leading-5 text-(--project-text-heading)">
            Area {report.area.name}
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}

type ReportListProps = {
  reports: DailyReportListItem[] | undefined;
  loading: boolean;
  error?: unknown;
  isFetching?: boolean;
  failed: boolean;
  retry: () => void;
};

function ReportRows({ reports }: { reports: DailyReportListItem[] }) {
  return (
    <div className="flex flex-col gap-2">
      {reports.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
    </div>
  );
}

export function SupervisorHomeReportList({ reports, loading, failed, retry, error, isFetching }: ReportListProps) {
  return (
    <section aria-labelledby="home-recent-title" className="space-y-3">
      <div className="flex min-h-10 items-center justify-between gap-1">
        <h2 id="home-recent-title" className="text-xl font-bold text-(--project-text-heading)">
          Laporan Terakhir
        </h2>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/fields/supervisor/history" />}
          className="min-h-10 shrink-0 px-2 text-xs font-semibold text-(--project-action) hover:bg-(--project-action)/10 sm:text-sm"
        >
          Lihat semua riwayat <ChevronRight className="size-4" />
        </Button>
      </div>
      <AsyncStateView error={error} isFetching={isFetching} isLoading={loading} isError={failed} data={reports} onRetry={retry}
        isEmpty={items => items.length === 0} emptyTitle="Belum ada laporan terkirim"
        emptyDescription="Laporan yang berhasil dikirim akan muncul di sini."
        loadingFallback={<SupervisorContentSkeleton variant="recent" />}>
        {items => <ReportRows reports={items} />}
      </AsyncStateView>
    </section>
  );
}
