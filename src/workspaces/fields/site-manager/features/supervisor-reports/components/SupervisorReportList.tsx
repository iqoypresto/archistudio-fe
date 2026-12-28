"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMyReportHistoryQuery } from "../hooks/sm-supervisor-report.hooks";
import { useSiteManagerBootstrapQuery } from "../../home/hooks/use-site-manager-bootstrap";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { ManagerHeader } from "../../../shell/ManagerHeader";
import { ManagerSupervisorFilters } from "./ManagerSupervisorFilters";
import { ManagerSupervisorCard } from "./ManagerSupervisorCard";
import { ManagerSupervisorPagination } from "./ManagerSupervisorPagination";
import { groupSupervisorReportsByPeriod } from "../lib/sm-supervisor-report-date";
export function SupervisorReportList() {
  const params = useSearchParams(); const router = useRouter(); const pathname = usePathname();
  const areaId = params.get("areaId") || undefined;
  const reportDate = params.get("reportDate") || undefined;
  const parsedPage = Number(params.get("page"));
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const areas = useSiteManagerBootstrapQuery();
  const query = useMyReportHistoryQuery({ scope: "team", areaId, reportDate, page, pageSize: 20, sortBy: "reportDate", sortOrder: "desc" });
  function change(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params); next.delete("page");
    for (const [key, value] of Object.entries(values)) { if (value) next.set(key, value); else next.delete(key); }
    router.push(`${pathname}?${next}`);
  }
  function pageHref(target: number) {
    const next = new URLSearchParams(params); next.set("page", String(target)); return `${pathname}?${next}`;
  }
  const choices = [...new Map(areas.data?.areas.map(item => [item.area.id, item.area]) ?? []).values()];
  return <div className="manager-supervisor-reports">
    <ManagerHeader home={false} title="Laporan Supervisor" footer={<ManagerSupervisorFilters areas={choices} areaId={areaId} reportDate={reportDate} onChange={change} loading={areas.isLoading} />} />
    <div className="manager-spv-content manager-content-sheet">
      {areas.isError && <p role="alert">Filter area belum dapat dimuat. <Button variant="outline" onClick={() => void areas.refetch()}>Coba lagi</Button></p>}
      <ManagerAsyncStateView skeleton="cards" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.data} isEmpty={items => !items.length} onRetry={() => void query.refetch()} emptyAction={page > 1 ? <Button variant="outline" onClick={() => router.push(pageHref(1))}>Kembali ke Halaman Pertama</Button> : undefined} emptyTitle="Belum ada laporan Supervisor" emptyDescription={areaId || reportDate ? "Tidak ada laporan yang sesuai dengan filter. Coba pilih area atau tanggal lain." : "Laporan Supervisor dari area kelolaan Anda akan muncul di sini."}>
        {items => <div className="manager-spv-groups">{groupSupervisorReportsByPeriod(items).map(group => <section key={group.key} aria-label={`Laporan ${group.label}`}>
          <h2 className="manager-spv-group-title"><span className="manager-spv-group-label">{group.label}</span><span className="manager-spv-group-rule" aria-hidden="true" /><span className="manager-spv-count-badge">{group.reports.length}</span></h2>
          <ul>{group.reports.map(report => <li key={report.id}><ManagerSupervisorCard report={report} /></li>)}</ul>
        </section>)}</div>}
      </ManagerAsyncStateView>
      {!query.isError && !query.isLoading && query.data && <ManagerSupervisorPagination updating={query.isFetching} meta={query.data.meta} href={pageHref} navigate={target => router.push(pageHref(target))} />}
    </div>
  </div>;
}
