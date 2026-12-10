"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import { useSiteManagerReportObligationsQuery } from "../hooks/site-manager-report.hooks";
import { SiteManagerObligationList } from "./SiteManagerObligationList";
import { SiteManagerReportHistory } from "./SiteManagerReportHistory";
export function ManagerReportHub() {
  const params = useSearchParams(); const router = useRouter(); const path = usePathname();
  const tab = params.get("tab") === "history" ? "history" : "obligations";
  const projectId = params.get("projectId") || undefined;
  const type = ["WEEKLY", "URGENT"].includes(params.get("type") ?? "") ? params.get("type")! : undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const query = useSiteManagerReportObligationsQuery();
  function change(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params); next.delete("page");
    for (const [key, value] of Object.entries(values)) { if (value) next.set(key, value); else next.delete(key); }
    router.push(`${path}?${next}`);
  }
  const projectFilter = <Select value={projectId ?? "ALL"} onValueChange={v => change({ projectId: v === "ALL" ? undefined : v ?? undefined })}>
    <SelectTrigger aria-label="Filter project" className="min-h-11"><SelectValue>{projectId ? query.data?.projects.find(p => p.id === projectId)?.name ?? "Project tidak tersedia" : "Semua Project"}</SelectValue></SelectTrigger>
    <SelectContent><SelectItem value="ALL">Semua Project</SelectItem>{query.data?.projects.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
  </Select>;
  return <div className="space-y-4"><Tabs value={tab} onValueChange={v => change({ tab: v })}>
    <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="obligations">Kewajiban{query.data ? ` (${query.data.summary.currentWeekMissing + query.data.summary.overdueMissing})` : ""}</TabsTrigger><TabsTrigger value="history">Riwayat</TabsTrigger></TabsList>
    <TabsContent value="obligations"><SiteManagerObligationList filters={{ projectId, page }} onPage={p => change({ page: String(p) })} projectFilter={projectFilter} /></TabsContent>
    <TabsContent value="history"><div className="my-3 space-y-2">{projectFilter}<Select value={type ?? "ALL"} onValueChange={v => change({ type: v === "ALL" ? undefined : v ?? undefined })}>
      <SelectTrigger aria-label="Jenis laporan" className="min-h-11"><SelectValue>{type === "WEEKLY" ? "Rutin" : type === "URGENT" ? "Mendesak" : "Semua jenis"}</SelectValue></SelectTrigger><SelectContent><SelectItem value="ALL">Semua jenis</SelectItem><SelectItem value="WEEKLY">Rutin</SelectItem><SelectItem value="URGENT">Mendesak</SelectItem></SelectContent>
    </Select></div><SiteManagerReportHistory filters={{ projectId, type }} currentPage={page} onPage={p => change({ page: String(p) })} /></TabsContent>
  </Tabs></div>;
}
