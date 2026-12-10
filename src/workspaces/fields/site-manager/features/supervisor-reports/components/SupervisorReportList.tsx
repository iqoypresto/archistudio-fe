"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMyReportHistoryQuery } from "../hooks/sm-supervisor-report.hooks";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import { formatIdDate } from "@/shared/lib/formatters";
export function SupervisorReportList() {
 const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
 const areaId = params.get("areaId") || undefined; const page = Math.max(1, Math.trunc(Number(params.get("page")) || 1));
 const areas = useSiteManagerBootstrapQuery();
 const query = useMyReportHistoryQuery({ scope: "team", areaId, page, pageSize: 20, sortBy: "reportDate", sortOrder: "desc" });
 function change(values: Record<string, string | undefined>) { const next = new URLSearchParams(params); next.delete("page"); for (const [k, v] of Object.entries(values)) { if (v) next.set(k, v); else next.delete(k); } router.push(`${pathname}?${next}`); }
 const dates = [...new Set(query.data?.data.map(r => r.reportDate) ?? [])];
 return <section className="space-y-4"><Select value={areaId ?? "ALL"} onValueChange={v => change({ areaId: v === "ALL" ? undefined : v ?? undefined })}><SelectTrigger aria-label="Area laporan Supervisor" className="min-h-11"><SelectValue placeholder="Semua area aktif">{areaId ? areas.data?.areas.find(a => a.area.id === areaId)?.area.name ?? "Area tidak tersedia" : "Semua area aktif"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="ALL">Semua area aktif</SelectItem>{areas.data?.areas.map(a => <SelectItem key={a.area.id} value={a.area.id}>{a.area.project.code} · {a.area.name}</SelectItem>)}</SelectContent></Select>
 {areas.isError && <p role="alert">Filter area belum dapat dimuat. <Button variant="outline" onClick={() => void areas.refetch()}>Coba lagi</Button></p>}
 <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.data} isEmpty={items => !items.length} onRetry={() => void query.refetch()} emptyTitle="Belum ada laporan Supervisor">
 {items => <div className="space-y-4">{dates.map(date => <section key={date} className="space-y-2"><h2 className="font-semibold">{formatIdDate(date)}</h2>{items.filter(r => r.reportDate === date).map(report => <Card key={report.id}><CardContent className="space-y-2 pt-4"><h3 className="font-semibold">{report.project.code} · {report.area.name}</h3><p>{report.supervisor.name} · {report.photoCount} foto</p><p className="text-sm">{report.lateLabel ?? "Tepat waktu"}</p><p className="line-clamp-2 text-sm">{report.preview}</p><Link href={`/fields/site-manager/supervisor-reports/${report.id}`} className={buttonVariants({ variant: "outline" })}>Detail</Link></CardContent></Card>)}</section>)}</div>}
 </AsyncStateView>{query.data && query.data.meta.totalPages > 1 && <div className="flex justify-between gap-2"><Button variant="outline" disabled={!query.data.meta.hasPreviousPage} onClick={() => change({ page: String(page - 1) })}>Sebelumnya</Button><span>{page}/{query.data.meta.totalPages}</span><Button variant="outline" disabled={!query.data.meta.hasNextPage} onClick={() => change({ page: String(page + 1) })}>Berikutnya</Button></div>}</section>;
}
