"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, UserRound } from "lucide-react";
import { ProjectFilePreviewDialog } from "@/components/field/project/ProjectFilePreviewDialog";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { StoredFileImage } from "@/components/ui/StoredFileImage";
import { useSiteManagerReportDetailQuery } from "@/hooks/site-manager-report.hooks";
import { formatIdDate, formatTimeInTimezone } from "@/lib/utils/office-format";
import { openProjectFile } from "@/lib/utils/project-file";
import type { ProjectFilePreviewItem } from "@/types/project-file.types";
import { ReportDetailSkeleton } from "./ReportDetailSkeleton";

function formatSubmittedLabel(iso: string): string {
  const time = formatTimeInTimezone(iso);
  return time ? `${formatIdDate(iso)}, ${time}` : formatIdDate(iso);
}

export function OfficeSiteManagerReportDetail({ reportId }: { reportId: string }) {
  const query = useSiteManagerReportDetailQuery(reportId, "office");
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);

  return (
    <>
      <AsyncStateView
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data}
        loadingFallback={<ReportDetailSkeleton />}
        onRetry={() => void query.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan Site Manager tidak tersedia atau Anda tidak memiliki akses."
      >
        {(report) => {
          const isUrgent = report.type === "URGENT";
          const submittedLabel = formatSubmittedLabel(report.submittedAt);
          const photos = report.photos ?? [];

          return (
            <article className="space-y-5 tabular-nums">
              <header className="space-y-2 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-muted">
                  <span className="font-mono font-medium text-text-secondary">
                    {report.area.project.code} / {report.area.code}
                  </span>
                  <StatusIndicator tone={isUrgent ? "warning" : "info"} className="text-xs">
                    {isUrgent ? "Laporan Mendesak" : "Laporan Rutin"}
                  </StatusIndicator>
                  <span className="inline-flex items-center gap-1.5 text-text-secondary">
                    <Calendar className="size-3.5 text-text-muted" aria-hidden="true" />
                    Dikirim {submittedLabel}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-text-secondary">
                    <Link
                      href={`/office/projects/${report.area.project.id}`}
                      className="rounded underline-offset-4 hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {report.area.project.name}
                    </Link>
                  </p>
                  <h2 className="font-heading text-xl font-semibold tracking-tight text-text-primary sm:text-[22px]">
                    {report.area.code} {report.area.name}
                  </h2>
                </div>
              </header>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:items-start">
                <div className="space-y-5">
                  <section aria-label="Isi laporan" className="rounded-xl border border-border bg-surface">
                    <div className="border-b border-border px-5 py-3.5">
                      <h3 className="text-sm font-semibold text-text-primary">Isi Laporan</h3>
                    </div>
                    <div className="space-y-2.5 px-5 py-4 text-sm leading-relaxed text-text-primary">
                      {report.bodyBlocks.map((block, index) =>
                        block.type === "bullet" ? (
                          <p key={index} className="max-w-[65ch] pl-4 before:-ml-4 before:mr-2 before:content-['•']">
                            {block.text}
                          </p>
                        ) : (
                          <p key={index} className="max-w-[65ch] whitespace-pre-wrap">
                            {block.text}
                          </p>
                        ),
                      )}
                    </div>
                  </section>

                  {photos.length > 0 && (
                    <section aria-label="Foto dokumentasi" className="rounded-xl border border-border bg-surface">
                      <div className="border-b border-border px-5 py-3.5">
                        <h3 className="text-sm font-semibold text-text-primary">
                          Foto Dokumentasi ({photos.length})
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
                        {photos.map((photo, index) => (
                          <figure
                            key={photo.storedFileId}
                            className="overflow-hidden rounded-lg border border-border bg-surface-elevated/40 transition-colors hover:border-white/25"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                openProjectFile(
                                  {
                                    id: photo.storedFileId,
                                    fileName: photo.caption || `foto-laporan-${index + 1}.jpg`,
                                    mimeType: "image/jpeg",
                                    sizeBytes: 0,
                                    uploadedAt: report.submittedAt,
                                    contentPath: photo.contentPath,
                                  },
                                  setPreviewFile,
                                )
                              }
                              aria-label={photo.caption ? `Perbesar foto: ${photo.caption}` : `Perbesar foto ${index + 1}`}
                              className="block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <StoredFileImage
                                contentPath={photo.contentPath}
                                alt={photo.caption || `Foto dokumentasi ${index + 1}`}
                                className="aspect-[4/3] w-full object-cover"
                                variant="thumb"
                              />
                            </button>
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
                </div>

                <aside className="space-y-5">
                  <section className="rounded-xl border border-border bg-surface">
                    <div className="flex items-center justify-between border-b border-border px-4 py-3">
                      <h3 className="text-xs font-semibold text-text-primary">Detail Pengiriman</h3>
                      <UserRound className="size-4 text-text-muted" aria-hidden="true" />
                    </div>
                    <dl className="divide-y divide-border/70 px-4 text-xs">
                      <div className="py-3">
                        <dt className="text-text-muted">Pengirim (Site Manager)</dt>
                        <dd className="mt-1 text-sm font-semibold text-text-primary">
                          {report.author?.name ?? "-"}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-text-muted">Proyek</dt>
                        <dd className="mt-1 font-medium text-text-primary">
                          <Link
                            href={`/office/projects/${report.area.project.id}`}
                            className="rounded underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {report.area.project.code} {report.area.project.name}
                          </Link>
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-text-muted">Area</dt>
                        <dd className="mt-1 font-medium text-text-primary">
                          {report.area.code} {report.area.name}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-text-muted">Waktu Kirim</dt>
                        <dd className="mt-1 font-medium text-text-secondary">{submittedLabel}</dd>
                      </div>
                    </dl>
                  </section>
                </aside>
              </div>
            </article>
          );
        }}
      </AsyncStateView>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
