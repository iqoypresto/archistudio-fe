"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { useReportDetailQuery } from "@/workspaces/office/features/daily-reports/hooks/report.hooks";
import { useAuthStore } from "@/core/auth/auth.store";
import { ReportDetailView } from "./ReportDetailView";
import { SingleReportPdfButton } from "./SingleReportPdfButton";

export function ReportDetailContent({
  reportId,
  backHref,
}: {
  reportId: string;
  backHref: string;
}) {
  const router = useRouter();
  const userRole = useAuthStore((state) => state.user?.role);
  const detailQuery = useReportDetailQuery(reportId, "office");
  const report = detailQuery.data;
  const isProjectArchived = Boolean(
    report && (report.project.status === "SELESAI" || Boolean(report.project.archivedAt)),
  );

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleBack}
          className="h-11 gap-1.5 border-border bg-surface px-3 text-xs text-text-secondary hover:bg-surface-active hover:text-text-primary sm:h-9"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Kembali
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {report && (userRole === "OWNER" || userRole === "ADMIN") && (
            <SingleReportPdfButton reportId={report.id} reportNumber={report.reportNumber} />
          )}
        </div>
      </div>

      {isProjectArchived && (
        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-text-secondary">
          <Info className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
          <span>
            Proyek ini sudah berstatus arsip/selesai. Laporan harian tetap dapat dibaca dan diunduh sebagai PDF.
          </span>
        </div>
      )}

      <AsyncStateView
        isLoading={detailQuery.isLoading}
        isError={detailQuery.isError}
        error={detailQuery.error}
        data={detailQuery.data}
        onRetry={() => detailQuery.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan tidak tersedia atau sudah tidak dapat diakses."
      >
        {(loadedReport) => <ReportDetailView report={loadedReport} surface="office" />}
      </AsyncStateView>
    </div>
  );
}
