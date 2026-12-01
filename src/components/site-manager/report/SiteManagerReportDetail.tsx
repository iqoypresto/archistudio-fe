"use client";

import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { StoredFileImage } from "@/components/ui/StoredFileImage";
import { useSiteManagerReportDetailQuery } from "@/hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/lib/api/api-surface";

export function SiteManagerReportDetail({ reportId, surface = "field" }: { reportId: string; surface?: ApiSurface }) {
  const query = useSiteManagerReportDetailQuery(reportId, surface);
  return (
    <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()}>
      {(report) => <article className="space-y-4">
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">{report.area.project.code} · {report.area.code}</p>
          <h2 className="mt-1 text-lg font-bold">{report.area.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{report.type === "WEEKLY" ? "Laporan rutin" : "Laporan mendesak"} · {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(report.submittedAt))} WIB</p>
        </section>
        <section aria-label="Isi laporan" className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          {report.bodyBlocks.map((block, index) => block.type === "bullet"
            ? <p key={index} className="pl-4 text-base leading-7 before:-ml-4 before:mr-2 before:content-['•']">{block.text}</p>
            : <p key={index} className="whitespace-pre-wrap text-base leading-7">{block.text}</p>)}
        </section>
        <section aria-label="Foto laporan" className="space-y-3">
          <h3 className="text-base font-bold">Foto dan keterangan</h3>
          {report.photos?.map((photo) => <figure key={photo.storedFileId} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <StoredFileImage contentPath={photo.contentPath} alt={photo.caption} className="aspect-[4/3] w-full object-cover" variant="thumb" />
            <figcaption className="p-3 text-sm text-slate-700">{photo.caption}</figcaption>
          </figure>)}
        </section>
      </article>}
    </AsyncStateView>
  );
}
