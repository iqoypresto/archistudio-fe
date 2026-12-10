"use client";
import Link from "next/link";
import { Building2, ChevronRight, ClipboardCheck, HardHat, History, MapPin, TriangleAlert, Wallet, Zap } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { useSiteManagerBootstrapQuery } from "../hooks/use-site-manager-bootstrap";
const shortcuts = [
 { path: "reports", label: "Laporan Rutin", icon: ClipboardCheck, tone: "bg-blue-100 text-blue-700" },
 { path: "reports/new?type=URGENT", label: "Laporan Mendesak", icon: Zap, tone: "bg-orange-100 text-orange-600" },
 { path: "reports?tab=history", label: "Riwayat Laporan", icon: History, tone: "bg-teal-100 text-teal-700" },
 { path: "supervisor-reports", label: "Laporan SPV", icon: HardHat, tone: "bg-amber-100 text-amber-700" },
 { path: "finance", label: "Keuangan", icon: Wallet, tone: "bg-emerald-100 text-emerald-700" },
 { path: "projects", label: "Project & Area", icon: Building2, tone: "bg-indigo-100 text-indigo-700" },
];
export function SiteManagerHomeContent() {
 const query = useSiteManagerBootstrapQuery();
 return <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()}>
 {data => <div className="space-y-6"><Card className="gap-0 py-4 shadow-md"><CardContent className="space-y-3 px-4"><div className="flex items-center justify-between"><div><p className="text-[13px] font-semibold text-slate-500">Wilayah Kerja Aktif</p><h2 className="mt-0.5 text-[22px] font-extrabold">{data.summary.areaCount} Area Kelolaan</h2><p className="text-sm text-slate-500">{data.summary.projectCount} project aktif</p></div><span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700"><MapPin className="size-6" aria-hidden /></span></div>
 <Link href="/fields/site-manager/reports" className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900"><span className="flex items-center gap-2"><TriangleAlert className="size-4 shrink-0" />{data.summary.currentWeekMissing > 0 ? `${data.summary.currentWeekMissing} belum terkirim minggu ini` : "Tidak ada kewajiban minggu ini yang belum terkirim"}</span><ChevronRight className="size-4" /></Link>
 {data.summary.overdueMissing > 0 && <p className="text-sm font-semibold text-rose-700">{data.summary.overdueMissing} laporan susulan belum terkirim</p>}
 </CardContent></Card>
 <section><h2 className="mb-3 text-[17px] font-bold">Menu Utama</h2><div className="grid grid-cols-3 gap-3">{shortcuts.map(({ path, label, icon: Icon, tone }) => <Link key={path} href={`/fields/site-manager/${path}`} className="site-manager-shortcut relative flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 text-center text-sm leading-tight font-bold shadow-sm"><span className={`mb-2 grid size-12 place-items-center rounded-2xl ${tone}`}><Icon className="size-6" aria-hidden /></span>{label}</Link>)}</div></section>
 <section className="space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="text-[17px] font-bold">Project Kelolaan Aktif</h2><Link href="/fields/site-manager/projects" className="text-sm font-bold text-indigo-700">Lihat Semua</Link></div>
 {!data.projects.length && <p className="text-sm text-slate-500">Belum ada project aktif. Kewajiban susulan tetap tersedia di Laporan.</p>}
 {data.projects.map(p => <Card key={p.id} className="gap-0 py-4"><CardContent className="space-y-2 px-4"><div className="flex items-center justify-between"><Badge className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">{p.code}</Badge><span className="text-sm font-semibold text-slate-500">{p.areaCount} Area</span></div><h3 className="text-lg font-bold">{p.name}</h3><p className="text-sm text-slate-600">{p.supervisorCount} Supervisor</p>{p.unassignedSupervisorCount > 0 && <p className="text-sm font-semibold text-amber-800">{p.unassignedSupervisorCount} area belum memiliki Supervisor</p>}<Link href={`/fields/site-manager/projects/${p.id}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-indigo-700">Lihat project<ChevronRight className="size-4" /></Link></CardContent></Card>)}
 </section><Link href="/fields/site-manager/help" className="inline-flex min-h-11 text-sm font-semibold text-slate-500 underline">Bantuan penggunaan</Link></div>}
 </AsyncStateView>;
}
