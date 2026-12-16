"use client";

import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { SiteManagerPdfButton } from "@/shared/components/reports/SiteManagerPdfButton";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { buttonVariants } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { useOfficeSiteManagerReportDetailQuery } from "@/workspaces/office/features/site-manager-reports/hooks/site-manager-report.hooks";
import type { SiteManagerReportListItem } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { cn } from "@/shared/lib/cn";
import { formatIdDate } from "@/shared/lib/formatters";
import { OfficeSiteManagerReportPhotos } from "./OfficeSiteManagerReportPhotos";

function formatSubmittedAt(iso: string): string {
  return `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso))} WIB`;
}

function formatDetailPeriod(report: SiteManagerReportListItem): string | null {
  if (report.type === "WEEKLY" && report.routineWeekStart) {
    return `Pekan mulai ${formatIdDate(report.routineWeekStart)}`;
  }
  if (report.type === "URGENT" && report.eventDate) {
    return `Tanggal kejadian ${formatIdDate(report.eventDate)}`;
  }
  return null;
}

export function OfficeSiteManagerReportDetail({ reportId }: { reportId: string }) {
  const query = useOfficeSiteManagerReportDetailQuery(reportId);
  const loadedReport = query.data;
  const loadedProject = loadedReport ? (loadedReport.project ?? loadedReport.area.project) : null;

  return (
    <div className="space-y-5 tabular-nums">
      <PageHeader
        kicker={loadedProject ? `${loadedProject.code} · ${loadedProject.name}` : undefined}
        title="Detail Laporan Site Manager"
        action={
          <>
            <Link
              href="/office/site-manager-reports"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-11 gap-1.5 text-xs sm:h-9",
              )}
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Kembali ke Daftar
            </Link>
            {loadedReport && (
              <SiteManagerPdfButton reportId={loadedReport.id} surface="office" />
            )}
          </>
        }
      />

      <AsyncStateView
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={loadedReport}
        onRetry={() => void query.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan Site Manager tidak tersedia atau Anda tidak memiliki akses."
      >
        {(report) => {
          const isUrgent = report.type === "URGENT";
          const project = report.project ?? report.area.project;
          const periodLabel = formatDetailPeriod(report);

          return (
            <article className="space-y-4">
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wide text-text-secondary">
                    {project.code} · {report.area.code}
                  </span>
                  <StatusIndicator tone={isUrgent ? "warning" : "info"}>
                    {isUrgent ? "Laporan Mendesak" : "Laporan Rutin Mingguan"}
                  </StatusIndicator>
                  {report.late && (
                    <StatusIndicator tone="danger">Terlambat</StatusIndicator>
                  )}
                </div>

                <h2 className="mt-2 font-heading text-lg font-semibold text-text-primary">
                  {project.name} — {report.area.name}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  {report.author?.name && (
                    <span className="inline-flex items-center gap-1.5 text-text-secondary">
                      <User className="size-3.5 text-text-muted" aria-hidden="true" />
                      Site Manager:{" "}
                      <strong className="font-medium text-text-primary">{report.author.name}</strong>
                    </span>
                  )}
                  {periodLabel && (
                    <span className="inline-flex items-center gap-1.5 text-text-secondary">
                      <Calendar className="size-3.5 text-text-muted" aria-hidden="true" />
                      {periodLabel}
                    </span>
                  )}
                  <span>Dikirim {formatSubmittedAt(report.submittedAt)}</span>
                </div>
              </section>

              <section
                aria-label="Isi laporan"
                className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
              >
                <h3 className="text-sm font-semibold text-text-primary">Isi Laporan</h3>
                <div className="space-y-2.5 text-sm leading-relaxed text-text-secondary">
                  {report.bodyBlocks.map((block, index) =>
                    block.type === "bullet" ? (
                      <p
                        key={index}
                        className="whitespace-pre-wrap pl-4 before:-ml-4 before:mr-2 before:content-['•']"
                      >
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

              <OfficeSiteManagerReportPhotos photos={report.photos ?? []} />
            </article>
          );
        }}
      </AsyncStateView>
    </div>
  );
}
