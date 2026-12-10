"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Clock3, FilePlus2 } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Badge } from "@/shared/components/ui/badge";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useSiteManagerReportObligationsQuery } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import { cn } from "@/shared/lib/cn";

const LABELS = { DUE: "Wajib dibuat", LATE: "Terlambat", SUBMITTED: "Terkirim" } as const;

export function SiteManagerObligationList({ filters = {}, onPage, projectFilter }: { projectFilter?: ReactNode; filters?: { projectId?: string; page?: number }; onPage?: (page: number) => void }) {
  const query = useSiteManagerReportObligationsQuery(filters);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-secondary">Laporan insiden lapangan</p>
          <h2 className="text-xl font-semibold tracking-tight text-text-primary">Perlu laporan mendesak?</h2>
        </div>
        <Link href="/fields/site-manager/reports/new?type=URGENT" className={cn(buttonVariants({ variant: "outline" }), "min-h-11 shrink-0 rounded-lg border-orange-600 bg-orange-600 px-3 text-white hover:bg-orange-700")}><FilePlus2 className="mr-2 size-4" /> Mendesak</Link>
      </div>
      <div className="flex items-center justify-between gap-3"><h2 className="text-base font-bold">Daftar Kewajiban</h2><div className="max-w-[60%]">{projectFilter}</div></div>
      {query.data && <p className="text-xs leading-5 text-slate-500">Seluruh project: {query.data.summary.currentWeekMissing} belum terkirim minggu ini · {query.data.summary.overdueMissing} susulan. Hasil filter: {query.data.meta.totalItems}.</p>}
      <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.items}
        isEmpty={(items) => items.length === 0} onRetry={() => void query.refetch()}
        emptyTitle="Belum ada area yang perlu dilaporkan" emptyDescription="Pastikan Owner telah menetapkan area kelolaan Site Manager Anda.">
        {(items) => (
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={`${item.area.id}:${item.weekStart}`} className={cn("rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1", !item.reportId && item.timeliness === "LATE" ? "ring-rose-300" : item.reportId && item.timeliness === "ON_TIME" ? "ring-emerald-200" : "ring-border")}>
                <CardHeader className="gap-2 px-4 pt-4 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-secondary">{item.area.project.code} · {item.area.code}</p>
                      <CardTitle className="mt-1 text-lg font-semibold tracking-tight text-text-primary">{item.area.name}</CardTitle>
                    </div>
                    <Badge className="shrink-0" variant={item.status === "LATE" ? "destructive" : item.status === "SUBMITTED" ? "secondary" : "outline"}>{item.reportId ? item.timeliness === "LATE" ? "Terkirim terlambat" : "Terkirim tepat waktu" : item.timeliness === "LATE" ? "Belum terkirim · Terlambat" : LABELS[item.status]}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-sm text-text-secondary"><Clock3 className="size-4 shrink-0 text-text-muted" />Batas {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(item.deadlineAt))}, 18.00 WIB</p>
                  {item.reportId ? <Link href={`/fields/site-manager/reports/${item.reportId}`} className={cn(buttonVariants({ variant: "outline" }), "min-h-11 w-full justify-center rounded-lg border-border text-text-primary hover:bg-surface-active sm:w-auto")}>Lihat laporan</Link>
                    : <Link href={`/fields/site-manager/reports/new?areaId=${item.area.id}&weekStart=${item.weekStart}`} className={cn(buttonVariants(), "min-h-11 w-full justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover sm:w-auto")}>Buat laporan</Link>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </AsyncStateView>
      {query.data && query.data.meta.totalPages > 1 && <div className="flex items-center justify-between gap-2"><Button variant="outline" disabled={!query.data.meta.hasPreviousPage} onClick={() => onPage?.(query.data!.meta.page - 1)}>Sebelumnya</Button><span>{query.data.meta.page}/{query.data.meta.totalPages}</span><Button variant="outline" disabled={!query.data.meta.hasNextPage} onClick={() => onPage?.(query.data!.meta.page + 1)}>Berikutnya</Button></div>}
    </div>
  );
}
