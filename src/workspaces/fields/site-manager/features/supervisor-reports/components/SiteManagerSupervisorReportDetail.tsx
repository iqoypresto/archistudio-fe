"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { buttonVariants } from "@/shared/components/ui/button";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { useReportDetailQuery } from "@/workspaces/fields/site-manager/features/supervisor-reports/hooks/sm-supervisor-report.hooks";
import { cn } from "@/shared/lib/cn";

export function SiteManagerSupervisorReportDetail({
  reportId,
  backHref,
}: {
  reportId: string;
  backHref: string;
}) {
  const query = useReportDetailQuery(reportId, "fields/site-manager");

  return (
    <div className="space-y-4 p-4">
      <Link href={backHref} className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
        <ArrowLeft className="size-4" />
        Kembali ke laporan Supervisor
      </Link>
      <AsyncStateView
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data}
        onRetry={() => void query.refetch()}
        emptyTitle="Laporan tidak ditemukan"
        emptyDescription="Data laporan Supervisor tidak tersedia atau Anda tidak memiliki akses."
      >
        {(report) => (
          <article className="space-y-4">
            <header className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-text-secondary">{report.project.code} · {report.area.code} · {report.reportDate}</p>
              <h1 className="mt-1 text-lg font-semibold text-text-primary">{report.area.name}</h1>
              <p className="mt-1 text-sm text-text-secondary">{report.supervisor.name}</p>
            </header>
            <section className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <h2 className="text-sm font-semibold">Isi laporan</h2>
              {report.progressText && <p className="whitespace-pre-wrap text-sm">{report.progressText}</p>}
              {report.obstaclesText && <p className="whitespace-pre-wrap text-sm"><strong>Kendala:</strong> {report.obstaclesText}</p>}
              {report.tomorrowPlanText && <p className="whitespace-pre-wrap text-sm"><strong>Rencana berikutnya:</strong> {report.tomorrowPlanText}</p>}
              {report.noWorkReason && <p className="whitespace-pre-wrap text-sm"><strong>Alasan tidak ada pekerjaan:</strong> {report.noWorkReason}</p>}
            </section>
            {report.photos.length > 0 && (
              <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <h2 className="text-sm font-semibold">Foto dokumentasi ({report.photos.length})</h2>
                <div className="grid grid-cols-2 gap-3">
                  {report.photos.map((photo) => (
                    <figure key={photo.id} className="overflow-hidden rounded-lg border border-border">
                      <StoredFileImage contentPath={photo.contentPath} alt={photo.caption ?? "Foto laporan Supervisor"} variant="thumb" className="aspect-[4/3] w-full object-cover" />
                      {photo.caption && <figcaption className="p-2 text-xs text-text-secondary">{photo.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </article>
        )}
      </AsyncStateView>
    </div>
  );
}
