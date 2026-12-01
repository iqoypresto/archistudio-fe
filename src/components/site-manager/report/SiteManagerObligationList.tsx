"use client";

import Link from "next/link";
import { Clock3, FilePlus2 } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSiteManagerReportObligationsQuery } from "@/hooks/site-manager-report.hooks";

const LABELS = { DUE: "Wajib dibuat", LATE: "Terlambat", SUBMITTED: "Terkirim" } as const;

export function SiteManagerObligationList() {
  const query = useSiteManagerReportObligationsQuery();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-sm text-slate-600">Laporan rutin · setiap area</p><h2 className="text-xl font-bold">Minggu ini</h2></div>
        <Button asChild variant="outline" className="min-h-12 rounded-xl border-blue-900 text-blue-950"><Link href="/site-manager/reports/new?type=URGENT"><FilePlus2 className="mr-2 size-4" /> Mendesak</Link></Button>
      </div>
      <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data}
        isEmpty={(items) => items.length === 0} onRetry={() => void query.refetch()}
        emptyTitle="Belum ada area yang perlu dilaporkan" emptyDescription="Pastikan Owner telah menetapkan area kelolaan Site Manager Anda.">
        {(items) => items.map((item) => (
          <Card key={item.area.id} className="rounded-2xl border-slate-200 bg-white shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold text-blue-800">{item.area.project.code} · {item.area.code}</p><CardTitle className="mt-1 text-base">{item.area.name}</CardTitle></div><Badge className="shrink-0" variant={item.status === "LATE" ? "destructive" : item.status === "SUBMITTED" ? "secondary" : "outline"}>{LABELS[item.status]}</Badge></div>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-600"><Clock3 className="size-4" />Batas Sabtu, 18.00 WIB</p>
              {item.reportId ? <Button asChild variant="outline" className="min-h-11"><Link href={`/site-manager/reports/${item.reportId}`}>Lihat laporan</Link></Button>
                : <Button asChild className="min-h-11 bg-blue-950 hover:bg-blue-900"><Link href={`/site-manager/reports/new?areaId=${item.area.id}&weekStart=${item.weekStart}`}>Buat laporan</Link></Button>}
            </CardContent>
          </Card>
        ))}
      </AsyncStateView>
    </div>
  );
}
