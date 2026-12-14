"use client";
import { ManagerAsyncStateView } from "../../shell/ManagerAsyncStateView";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/components/ui/tabs";
import { ManagerFinanceSummary, ManagerFinanceTotal } from "./ManagerFinanceSummary";
import { ManagerFinanceChart } from "./ManagerFinanceChart";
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
    <TabsList className="grid w-full grid-cols-2" aria-label="Tampilan keuangan"><TabsTrigger value="summary">Ringkasan</TabsTrigger><TabsTrigger value="transactions">Transaksi{projectSummary.data ? ` (${projectSummary.data.transactionCount})` : ""}</TabsTrigger></TabsList>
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
  const { summary, context } = page;
  return <>
    <ManagerAsyncStateView skeleton="control" {...summary} isLoading={context.isLoading || summary.isLoading} onRetry={() => void summary.refetch()}>
      {data => <p className="manager-finance-transaction-meta" aria-live="polite">{data.transactionCount} transaksi sesuai filter · Total {financeMoney(data.totalAmount)}</p>}
    </ManagerAsyncStateView>
    <ManagerFinanceList page={page} />
  </>;
}
function AreaPanel({ page }: { page: Page }) {
  const { summary, projectSummary, context, scope, detailAreaId, valid } = page;
  const area = context.data?.areas.find(a => a.id === detailAreaId);
  return <>
    {(valid || context.isLoading) && <ManagerAsyncStateView skeleton="finance" {...summary} isLoading={context.isLoading || summary.isLoading} onRetry={() => void summary.refetch()}>
      {data => <><ManagerFinanceTotal data={data} title={`Total ${area?.name ?? "Area"}`} contribution={projectSummary.data ? `${projectSummary.data.areaBreakdown.find(a => a.areaId === detailAreaId)?.percentage ?? 0}% dari cakupan proyek` : undefined} />
        <p className="manager-finance-transaction-meta">{data.areaBreakdown[0]?.supervisors.length ? `Dicatat oleh: ${data.areaBreakdown[0].supervisors.map(s => s.name).join(", ")}` : "Tidak ada pengeluaran tercatat pada minggu ini."}</p>
        <ManagerFinanceChart key={`${scope.projectId}-${scope.weekStart}-${detailAreaId}`} data={data} title={`Pengeluaran per Kategori · ${area?.name ?? "Area"}`} /></>}
    </ManagerAsyncStateView>}
    <div className="manager-finance-section-title"><h2>Transaksi Area{summary.data ? ` (${summary.data.transactionCount})` : ""}</h2><ManagerFinanceSort value={scope.sortBy} onChange={sortBy => page.change({ sortBy })} /></div>
    {(valid || context.isLoading) && <ManagerFinanceList page={page} />}
  </>;
}
