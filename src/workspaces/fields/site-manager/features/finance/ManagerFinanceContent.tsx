"use client";
import { Button } from "@/shared/components/ui/button";
import { ManagerHeader } from "../../shell/ManagerHeader";
import { ManagerBackButton } from "../../shell/ManagerBackButton";
import { managerWeekRange } from "../reports/lib/manager-obligation-display";
import { ManagerFinanceExport } from "./ManagerFinanceExport";
import { ManagerFinancePanels } from "./ManagerFinancePanels";
import { ManagerFinanceContextControls } from "./ManagerFinanceContextControls";
import { useManagerFinancePage } from "./hooks/use-manager-finance-page";
export function ManagerFinanceContent() {
  const page = useManagerFinancePage();
  const { context, scope, summary, detailAreaId, valid } = page;
  const project = context.data?.projects.find(p => p.id === scope.projectId);
  const area = context.data?.areas.find(a => a.id === detailAreaId && a.projectId === scope.projectId);
  const exportAction = <ManagerFinanceExport key={JSON.stringify(scope)} scope={scope} project={project?.name} area={context.data?.areas.find(a => a.id === scope.areaId)?.name}
    count={summary.data?.transactionCount ?? 0} disabled={!valid || summary.isFetching || summary.isLoading || summary.isError || context.isError || !summary.data?.transactionCount} />;
  return <div className={`manager-finance-page ${detailAreaId ? "manager-finance-area-page" : ""}`}>
    <ManagerHeader home={false} title={detailAreaId ? area?.name ?? "Detail Area" : "Laporan Keuangan"} action={exportAction}
      subtitle={detailAreaId ? `${project?.name ?? "Project"} · ${managerWeekRange(scope.weekStart)}` : undefined}>
      {detailAreaId && <ManagerBackButton label="Kembali ke Ringkasan" onClick={() => page.change({ detailAreaId: undefined, areaId: undefined, category: undefined, tab: "summary" })} />}
    </ManagerHeader>
    <div className="manager-finance-content manager-content-sheet">
      <ManagerFinanceContextControls page={page} />
      {!valid && !context.isLoading && !context.isError && <div role="alert" className="manager-finance-scope-error"><p>{!page.validWeek ? "Periode tidak valid. Minggu harus dimulai hari Senin." : "Project atau area tidak tersedia pada minggu ini."}</p><Button variant="outline" onClick={() => page.change({ projectId: context.data?.projects[0]?.id, weekStart: undefined })}>Atur Ulang Cakupan</Button></div>}
      <ManagerFinancePanels page={page} />
    </div>
  </div>;
}
