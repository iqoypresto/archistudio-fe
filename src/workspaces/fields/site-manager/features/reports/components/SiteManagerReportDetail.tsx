"use client";

import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { ManagerPhotoGallery } from "@/workspaces/fields/site-manager/features/reports/components/ManagerPhotoGallery";
import { useSiteManagerReportDetailQuery } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/core/api/api-surface";

function formatSubmittedAt(iso: string): string {
  return `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso))}`;
}

export function SiteManagerReportDetail({
  reportId,
  surface = "fields/site-manager",
}: {
  reportId: string;
  surface?: ApiSurface;
}) {
  const query = useSiteManagerReportDetailQuery(reportId, surface);

  return (
    <AsyncStateView
      isLoading={query.isLoading}
      isError={query.isError}
      error={query.error}
      data={query.data}
      onRetry={() => void query.refetch()}
      emptyTitle="Laporan tidak ditemukan"
      emptyDescription="Data laporan Site Manager tidak tersedia atau Anda tidak memiliki akses."
    >
      {(report) => {
        const isUrgent = report.type === "URGENT";
        return (
          <article className="space-y-4 tabular-nums">
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  {report.area.project.code} · {report.area.code}
                </span>
                <StatusIndicator tone={isUrgent ? "warning" : "info"}>
                  {isUrgent ? "Laporan Mendesak" : "Laporan Rutin"}
                </StatusIndicator>
              </div>
              <p className="mt-2 text-sm">{report.author?.name}{report.type === "WEEKLY" ? report.late ? " · Terkirim terlambat" : " · Terkirim tepat waktu" : ""}</p>
              {report.routineWeekStart && <p className="text-sm">Minggu mulai {formatSubmittedAt(report.routineWeekStart)}</p>}
              <h2 className="mt-2 font-heading text-lg font-semibold text-text-primary">
                {report.area.name}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                {report.type === "URGENT" && report.eventDate ? `Tanggal kejadian ${formatSubmittedAt(report.eventDate)} · ` : ""}Tanggal kirim {formatSubmittedAt(report.submittedAt)}
              </p>
            </section>

            <section
              aria-label="Isi laporan"
              className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
            >
              <h3 className="text-sm font-semibold text-text-primary">Isi Laporan</h3>
              <div className="space-y-2.5 text-sm leading-relaxed text-text-secondary">
                {report.bodyBlocks.map((block, index) =>
                  block.type === "bullet" ? (
                    <p key={index} className="pl-4 before:-ml-4 before:mr-2 before:content-['•']">
                      {block.text}
                    </p>
                  ) : (
                    <p key={index} className="whitespace-pre-wrap">
                      {block.text}
                    </p>
                  ),
                )}
              </div>
            </section>

            {Boolean(report.photos?.length) && <ManagerPhotoGallery photos={report.photos ?? []} />}
          </article>
        );
      }}
    </AsyncStateView>
  );
}
