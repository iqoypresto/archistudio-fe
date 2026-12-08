"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/core/api/api-error";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import { useReportDetailQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { SupervisorReportDetailView } from "./SupervisorReportDetailView";
import { ReportDetailSkeleton } from "./ReportDetailSkeleton";

export function SupervisorReportDetailContent({
  reportId,
  backHref,
}: {
  reportId: string;
  backHref: string;
}) {
  const query = useReportDetailQuery(reportId, "fields/supervisor");
  const isNotFound = query.error instanceof ApiError
    && (query.error.statusCode === 404 || query.error.code === "RESOURCE_NOT_FOUND");

  return (
    <div className="min-w-0 space-y-3">
      <Link
        href={backHref}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10 gap-1.5")}
      >
        <ArrowLeft className="size-3.5" />
        Kembali ke Riwayat
      </Link>
      <AsyncStateView
        isLoading={query.isLoading}
        isError={query.isError && !isNotFound}
        error={query.error}
        data={query.data}
        onRetry={() => void query.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan ini tidak tersedia atau sudah tidak dapat diakses."
        loadingFallback={<ReportDetailSkeleton />}
      >
        {(report) => <SupervisorReportDetailView report={report} />}
      </AsyncStateView>
    </div>
  );
}
