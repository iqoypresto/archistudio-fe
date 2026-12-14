"use client";
import { SiteManagerPdfButton } from "@/shared/components/reports/SiteManagerPdfButton";

import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { useOfficeSiteManagerReportDetailQuery } from "@/workspaces/office/features/site-manager-reports/hooks/site-manager-report.hooks";

function formatSubmittedAt(iso: string): string {
  return `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso))} WIB`;
}

export function OfficeSiteManagerReportDetail({ reportId }: { reportId: string }) {
  const query = useOfficeSiteManagerReportDetailQuery(reportId);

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
            <SiteManagerPdfButton reportId={report.id} surface={"office"} />
            <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  {report.area.project.code} · {report.area.code}
                </span>
                <StatusIndicator tone={isUrgent ? "warning" : "info"}>
                  {isUrgent ? "Laporan Mendesak" : "Laporan Rutin"}
                </StatusIndicator>
              </div>
              <h2 className="mt-2 font-heading text-lg font-semibold text-text-primary">
                {report.area.name}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Dikirim {formatSubmittedAt(report.submittedAt)}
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
                    <p key={index} className="whitespace-pre-wrap pl-4 before:-ml-4 before:mr-2 before:content-['•']">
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

            {report.photos && report.photos.length > 0 && (
              <section
                aria-label="Foto laporan"
                className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
              >
                <h3 className="text-sm font-semibold text-text-primary">
                  Foto Dokumentasi ({report.photos.length})
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {report.photos.map((photo) => (
                    <figure
                      key={photo.storedFileId}
                      className="overflow-hidden rounded-lg border border-border bg-canvas/40"
                    >
                      <StoredFileImage
                        contentPath={photo.contentPath}
                        alt={photo.caption}
                        className="aspect-[4/3] w-full object-cover"
                        variant="thumb"
                      />
                      {photo.caption && (
                        <figcaption className="border-t border-border p-3 text-xs text-text-secondary">
                          {photo.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </article>
        );
      }}
    </AsyncStateView>
  );
}
