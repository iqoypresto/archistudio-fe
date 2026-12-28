"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/tabs";
import { useSiteManagerReportObligationsQuery, useSiteManagerReportHistoryQuery } from "../hooks/site-manager-report.hooks";
import { SiteManagerObligationList } from "./SiteManagerObligationList";
import { SiteManagerReportHistory } from "./SiteManagerReportHistory";
import { ManagerProjectFilterDrawer } from "./ManagerProjectFilterDrawer";
import { ManagerReportTypeFilterDrawer } from "./ManagerReportTypeFilterDrawer";
export function ManagerReportHub() {
  const params = useSearchParams(); const router = useRouter(); const path = usePathname();
  const tab = params.get("tab") === "history" ? "history" : "obligations";
  const projectId = params.get("projectId") || undefined;
  const type = ["WEEKLY", "URGENT"].includes(params.get("type") ?? "") ? params.get("type")! : undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const query = useSiteManagerReportObligationsQuery();
  const history = useSiteManagerReportHistoryQuery(1, 1);
  function change(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params); next.delete("page");
    for (const [key, value] of Object.entries(values)) { if (value) next.set(key, value); else next.delete(key); }
    router.push(`${path}?${next}`);
  }
  const projectFilter = <ManagerProjectFilterDrawer projects={query.data?.projects ?? []} projectId={projectId} onChange={id => change({ projectId: id })}
    loading={query.isLoading} failed={query.isError} onRetry={() => void query.refetch()} context={tab} />;
  return <div className="manager-report-hub"><Tabs value={tab} onValueChange={v => change({ tab: v })}>
    <TabsList className="grid w-full grid-cols-2" aria-label="Jenis daftar laporan"><TabsTrigger value="obligations"><span>Kewajiban</span>{query.data && <span className="manager-report-count" aria-label={`${query.data.summary.totalMissing} kewajiban`}>{query.data.summary.totalMissing}</span>}</TabsTrigger><TabsTrigger value="history"><span>Riwayat</span>{history.data && <span className="manager-report-count" aria-label={`${history.data.meta.totalItems} laporan`}>{history.data.meta.totalItems}</span>}</TabsTrigger></TabsList>
    <TabsContent value="obligations"><SiteManagerObligationList filters={{ projectId, page }} onPage={p => change({ page: String(p) })}
      projectFilter={projectFilter} /></TabsContent>
    <TabsContent value="history"><div className="manager-history-filters">{projectFilter}<ManagerReportTypeFilterDrawer type={type} onChange={value => change({ type: value })} />
    </div><SiteManagerReportHistory filters={{ projectId, type }} currentPage={page} onPage={p => change({ page: String(p) })} /></TabsContent>
  </Tabs></div>;
}
