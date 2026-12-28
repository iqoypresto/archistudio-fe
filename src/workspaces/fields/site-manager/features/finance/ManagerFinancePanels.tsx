"use client";
import { ManagerAsyncStateView } from "../../shell/ManagerAsyncStateView";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/tabs";
import { ManagerFinanceSummary, ManagerFinanceTotal } from "./ManagerFinanceSummary";
import { ManagerFinanceFilters, ManagerFinanceSort } from "./ManagerFinanceFilters";
import { ManagerFinanceEmpty } from "./ManagerFinanceEmpty";
import { ManagerFinanceList } from "./ManagerFinanceList";
import type { useManagerFinancePage } from "./hooks/use-manager-finance-page";
import { financeMoney } from "./manager-finance-display";
type Page = ReturnType<typeof useManagerFinancePage>;
export function ManagerFinancePanels({ page }: { page: Page }) {
  const { tab, projectSummary, context, valid, detailAreaId } = page;
  if (detailAreaId) return <AreaPanel page={page} />;
  return <Tabs value={tab} onValueChange={value => page.change({ tab: value })} className="manager-finance-tabs">
    <TabsList className="grid w-full grid-cols-2" aria-label="Tampilan keuangan"><TabsTrigger value="summary">Ringkasan</TabsTrigger><TabsTrigger value="transactions" className="manager-finance-tab-trigger"><span>Transaksi</span>{projectSummary.data && <span className="manager-finance-count-badge manager-finance-tab-badge">{projectSummary.data.transactionCount}</span>}</TabsTrigger></TabsList>
    <TabsContent value="summary" className="manager-finance-summary">
      {(valid || context.isLoading) && <ManagerAsyncStateView skeleton="finance" {...projectSummary} isLoading={context.isLoading || projectSummary.isLoading} error={projectSummary.error} onRetry={() => void projectSummary.refetch()}>
        {data => <><ManagerFinanceTotal data={data} /><ManagerFinanceSummary data={data} onArea={page.openArea} onTransactions={() => page.change({ tab: "transactions", areaId: undefined, category: undefined })} />
          {!data.transactionCount && <ManagerFinanceEmpty onPrevious={() => page.shift(-7)} onReset={page.reset} />}</>}
      </ManagerAsyncStateView>}
    </TabsContent>
    <TabsContent value="transactions" className="manager-finance-summary">
      <ManagerFinanceFilters data={projectSummary.data} scope={page.scope} onChange={page.change} />
      {(valid || context.isLoading) && <TransactionResults page={page} />}
    </TabsContent>
  </Tabs>;
}
function TransactionResults({ page }: { page: Page }) {
  const { summary, context, scope } = page;
  const hasActiveFilter = Boolean(scope.areaId || scope.category);
  return <>
    {hasActiveFilter && (validScope(page) || context.isLoading) && <ManagerAsyncStateView skeleton="control" {...summary} isLoading={context.isLoading || summary.isLoading} onRetry={() => void summary.refetch()}>
      {data => <div className="manager-finance-filter-summary" aria-live="polite"><span>Hasil filter · {data.transactionCount} transaksi</span><strong>{financeMoney(data.totalAmount)}</strong></div>}
    </ManagerAsyncStateView>}
    <ManagerFinanceList page={page} />
  </>;
}
const validScope = (page: Page) => page.valid;
function AreaPanel({ page }: { page: Page }) {
  const { summary, projectSummary, context, scope, detailAreaId, valid } = page;
  const area = context.data?.areas.find(a => a.id === detailAreaId);
  return <>
    {(valid || context.isLoading) && <ManagerAsyncStateView skeleton="finance" {...summary} isLoading={context.isLoading || summary.isLoading} onRetry={() => void summary.refetch()}>
      {data => {
        const contribution = projectSummary.data ? `${projectSummary.data.areaBreakdown.find(a => a.areaId === detailAreaId)?.percentage ?? 0}% dari cakupan proyek` : undefined;
        const subtitle = data.areaBreakdown[0]?.supervisors.length ? `Dicatat oleh: ${data.areaBreakdown[0].supervisors.map(s => s.name).join(", ")}` : "Tidak ada pengeluaran tercatat pada minggu ini.";
        return <ManagerFinanceTotal key={`${scope.projectId}-${scope.weekStart}-${detailAreaId}`} data={data} title={`Total ${area?.name ?? "Area"}`} contribution={contribution} subtitle={subtitle} />;
      }}
    </ManagerAsyncStateView>}
    <div className="manager-finance-section-title"><h2 className="manager-finance-heading-badge"><span>Transaksi Area</span>{summary.data && <span className="manager-finance-count-badge">{summary.data.transactionCount}</span>}</h2><ManagerFinanceSort value={scope.sortBy} onChange={sortBy => page.change({ sortBy })} /></div>
    {(valid || context.isLoading) && <ManagerFinanceList page={page} />}
  </>;
}
