"use client";
import { Button } from "@/shared/components/ui/button";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import type { useManagerFinancePage } from "./hooks/use-manager-finance-page";
import { ManagerFinanceTransactions } from "./ManagerFinanceTransactions";
import { ManagerFinancePagination } from "./ManagerFinancePagination";
export function ManagerFinanceList({ page }: { page: ReturnType<typeof useManagerFinancePage> }) {
  const { list } = page;
  return <><ManagerAsyncStateView skeleton="transactions" isPlaceholderData={list.isPlaceholderData} isFetching={list.isFetching} isLoading={page.context.isLoading || list.isLoading} isError={list.isError} error={list.error} data={list.data?.data} isEmpty={items => !items.length} onRetry={() => void list.refetch()}
    emptyTitle="Tidak ada transaksi di halaman ini" emptyDescription="Ganti filter atau kembali ke halaman pertama." emptyAction={<Button variant="outline" onClick={() => page.change({ page: "1" })}>Ke Halaman Pertama</Button>}>
    {items => <ManagerFinanceTransactions key={JSON.stringify(page.scope)} items={items} hideArea={Boolean(page.detailAreaId)} />}
  </ManagerAsyncStateView>{!list.isLoading && !list.isError && list.data && <ManagerFinancePagination updating={list.isFetching} meta={list.data.meta} href={page.pageHref} onPage={page.onPage} />}</>;
}
