"use client";

import Link from "next/link";
import { useState } from "react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useSiteManagerReportHistoryQuery } from "@/hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/lib/api/api-surface";

export function SiteManagerReportHistory({ surface = "field" }: { surface?: ApiSurface }) {
  const [page, setPage] = useState(1);
  const query = useSiteManagerReportHistoryQuery(page, 20, surface);
  return (
    <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.data}
      isEmpty={(items) => items.length === 0} onRetry={() => void query.refetch()}
      emptyTitle="Belum ada laporan terkirim" emptyDescription="Laporan rutin dan mendesak yang sudah dikirim akan muncul di sini.">
      {(items) => <div className="space-y-3">{items.map((item) => (
        <Card key={item.id} className="rounded-2xl border-slate-200 bg-white shadow-sm">
          <CardHeader className="pb-2"><div className="flex items-center justify-between gap-2"><Badge variant="outline">{item.type === "WEEKLY" ? "Rutin" : "Mendesak"}</Badge><span className="text-xs text-slate-500">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(item.submittedAt))} WIB</span></div><CardTitle className="text-base">{item.area.project.code} · {item.area.name}</CardTitle></CardHeader>
          <CardContent className="flex items-end justify-between gap-3"><p className="line-clamp-2 text-sm text-slate-600">{item.bodyBlocks[0]?.text}</p><Link href={`${surface === "office" ? "/office/site-manager-reports" : "/site-manager/reports"}/${item.id}`} className={cn(buttonVariants({ variant: "outline" }), "min-h-11 shrink-0")}>Detail</Link></CardContent>
        </Card>
      ))}{query.data && query.data.meta.totalPages > 1 && <div className="flex items-center justify-between pt-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</Button><span className="text-xs text-slate-600">Halaman {page} dari {query.data.meta.totalPages}</span><Button variant="outline" disabled={!query.data.meta.hasNextPage} onClick={() => setPage((value) => value + 1)}>Berikutnya</Button></div>}</div>}
    </AsyncStateView>
  );
}
