"use client";

import Link from "next/link";
import { useMyReportHistoryQuery } from "@/workspaces/fields/site-manager/features/supervisor-reports/hooks/sm-supervisor-report.hooks";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";

export function SupervisorReportList() {
  const query = useMyReportHistoryQuery({ scope: "team", page: 1, pageSize: 30, sortBy: "reportDate", sortOrder: "desc" });
  if (query.isLoading) return <p className="p-5 text-sm text-slate-500">Memuat laporan Supervisor…</p>;
  if (query.isError) return <div className="p-5 text-sm">Laporan belum dapat dimuat. <Button variant="outline" onClick={() => void query.refetch()}>Coba lagi</Button></div>;
  return <div className="space-y-3 p-4"><h1 className="text-xl font-semibold">Laporan Supervisor</h1>{query.data?.data.map((report) => <Card key={report.id}><CardContent className="flex items-center justify-between gap-3"><div><p className="font-semibold">{report.area.code} · {report.area.name}</p><p className="text-sm text-slate-600">{report.supervisor.name} · {report.reportDate}</p><p className="text-xs text-slate-500">{report.lateLabel ?? "Tepat waktu"}</p></div><Link href={`/fields/site-manager/supervisor-reports/${report.id}`} className={buttonVariants({ variant: "outline" })}>Detail</Link></CardContent></Card>)}{!query.data?.data.length && <p className="rounded-xl border p-5 text-sm text-slate-500">Belum ada laporan.</p>}</div>;
}
