"use client";

import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { buttonVariants } from "@/components/ui/button";
import { useReportDetailQuery } from "@/hooks/report.hooks";
import { ApiError } from "@/lib/api/api-error";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { FieldReportDetailView } from "./FieldReportDetailView";
import { ReportDetailSkeleton } from "./ReportDetailSkeleton";
import { ReportDetailView } from "./ReportDetailView";
import { SingleReportPdfButton } from "./SingleReportPdfButton";
import type { ApiSurface } from "@/lib/api/api-surface";

export function ReportDetailContent({
  reportId,
  backHref,
  surface = "office",
}: {
  reportId: string;
  backHref: string;
  surface?: ApiSurface;
}) {
  const userRole = useAuthStore((state) => state.user?.role);
  const detailQuery = useReportDetailQuery(reportId, surface);
  const report = detailQuery.data;
  const isProjectArchived = Boolean(
    report && (report.project.status === "SELESAI" || Boolean(report.project.archivedAt)),
  );
  const isNotFound = detailQuery.error instanceof ApiError
    && (detailQuery.error.statusCode === 404 || detailQuery.error.code === "RESOURCE_NOT_FOUND");

  return (
    <div className={cn("min-w-0", surface !== "field" && "space-y-5")}>
      {surface !== "field" && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href={backHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-10 gap-1.5 border-border bg-surface px-3 text-xs text-text-secondary hover:bg-surface-active hover:text-text-primary sm:h-9",
            )}
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke Daftar
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {report && (userRole === "OWNER" || userRole === "ADMIN") && (
              <SingleReportPdfButton reportId={report.id} reportNumber={report.reportNumber} />
            )}

          </div>
        </div>
      )}

      {userRole === "OWNER" && isProjectArchived && surface === "office" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-text-secondary">
          <Info className="mt-0.5 size-4 shrink-0 text-text-muted" />
          <span>
            Proyek ini berada di Archive sehingga laporan bersifat baca saja. Pulihkan proyek terlebih dahulu untuk mengakses data proyek.
          </span>
        </div>
      )}

      <AsyncStateView
        isLoading={detailQuery.isLoading}
        isError={surface === "field" ? detailQuery.isError && !isNotFound : detailQuery.isError}
        error={detailQuery.error}
        data={detailQuery.data}
        onRetry={() => detailQuery.refetch()}
        emptyTitle={surface === "field" ? "Laporan tidak ditemukan" : undefined}
        emptyDescription={surface === "field" ? "Data laporan ini tidak tersedia atau sudah tidak dapat diakses." : undefined}
        loadingFallback={surface === "field" ? <ReportDetailSkeleton /> : undefined}
      >
        {(loadedReport) => (
          <>
            {surface === "field" ? (
              <FieldReportDetailView report={loadedReport} />
            ) : (
              <ReportDetailView report={loadedReport} surface={surface} />
            )}
          </>
        )}
      </AsyncStateView>
    </div>
  );
}
