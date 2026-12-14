"use client";
import { useLastAvailable } from "@/shared/hooks/use-last-available";
import { ManagerAsyncStateView } from "../../shell/ManagerAsyncStateView";
import { ManagerFinanceWeek, ManagerFinanceProject } from "./ManagerFinanceControls";
import type { useManagerFinancePage } from "./hooks/use-manager-finance-page";
export function ManagerFinanceContextControls({ page }: { page: ReturnType<typeof useManagerFinancePage> }) {
  const { context, scope, detailAreaId } = page;
  const display = useLastAvailable(context.data);
  return <>
    {!detailAreaId && <>
      <ManagerFinanceProject context={context.data ?? (context.isLoading ? display : undefined) ?? { projects: [], areas: [] }} projectId={scope.projectId}
        disabled={!context.data || context.isError} onChange={projectId => page.change({ projectId })} />
      <ManagerFinanceWeek weekStart={scope.weekStart} onShift={page.shift} />
    </>}
    {context.isLoading && <span className="sr-only" role="status">Memuat cakupan periode…</span>}
    {!context.isLoading && (context.isError || !context.data?.projects.length) && <ManagerAsyncStateView skeleton="control" {...context} onRetry={() => void context.refetch()}
      isEmpty={data => !data.projects.length} emptyTitle="Tidak ada cakupan pada minggu ini" emptyDescription="Pilih minggu lain untuk melihat penugasan dan transaksi yang berizin.">{() => null}</ManagerAsyncStateView>}
  </>;
}
