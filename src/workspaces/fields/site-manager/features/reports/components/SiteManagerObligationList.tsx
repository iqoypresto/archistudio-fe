"use client";

import Link from "next/link";
import { Clock3, FilePlus2 } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useSiteManagerReportObligationsQuery } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import { cn } from "@/shared/lib/cn";

const LABELS = { DUE: "Wajib dibuat", LATE: "Terlambat", SUBMITTED: "Terkirim" } as const;

export function SiteManagerObligationList() {
  const query = useSiteManagerReportObligationsQuery();
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 shadow-sm">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-secondary">Laporan rutin · setiap area</p>
          <h2 className="text-xl font-semibold tracking-tight text-text-primary">Kewajiban laporan</h2>
        </div>
        <Link href="/fields/site-manager/reports/new?type=URGENT" className={cn(buttonVariants({ variant: "outline" }), "min-h-11 shrink-0 rounded-lg border-border bg-surface px-3 text-text-primary hover:bg-surface-active")}><FilePlus2 className="mr-2 size-4" /> Mendesak</Link>
      </div>
      <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data}
        isEmpty={(items) => items.length === 0} onRetry={() => void query.refetch()}
        emptyTitle="Belum ada area yang perlu dilaporkan" emptyDescription="Pastikan Owner telah menetapkan area kelolaan Site Manager Anda.">
        {(items) => (
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={`${item.area.id}:${item.weekStart}`} className="rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1 ring-border">
                <CardHeader className="gap-2 px-4 pt-4 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-text-secondary">{item.area.project.code} · {item.area.code}</p>
                      <CardTitle className="mt-1 text-lg font-semibold tracking-tight text-text-primary">{item.area.name}</CardTitle>
                    </div>
                    <Badge className="shrink-0" variant={item.status === "LATE" ? "destructive" : item.status === "SUBMITTED" ? "secondary" : "outline"}>{LABELS[item.status]}</Badge>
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
    </div>
  );
}
