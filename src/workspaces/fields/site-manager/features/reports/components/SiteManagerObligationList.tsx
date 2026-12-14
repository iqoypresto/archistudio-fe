"use client";

import type { ReactNode } from "react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { useSiteManagerReportObligationsQuery } from "../hooks/site-manager-report.hooks";
import { ManagerUrgentBanner } from "./ManagerUrgentBanner";
import { ManagerObligationCard } from "./ManagerObligationCard";
import { ManagerPagination } from "../../../shell/ManagerPagination";

export function SiteManagerObligationList({ filters = {}, onPage, projectFilter }: { projectFilter?: ReactNode; filters?: { projectId?: string; page?: number }; onPage?: (page: number) => void }) {
  const query = useSiteManagerReportObligationsQuery(filters);
  return <div className="manager-obligations">
    <ManagerUrgentBanner />
    <div className="manager-obligation-toolbar"><h2>Daftar Kewajiban</h2>{projectFilter}</div>
    <ManagerAsyncStateView skeleton="cards" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.items}
      isEmpty={items => items.length === 0} onRetry={() => void query.refetch()}
      emptyTitle="Tidak ada kewajiban pada pilihan ini" emptyDescription="Pilih project lain untuk memeriksa kewajiban laporan Anda.">
      {items => <div className="manager-obligation-list">{items.map(item => <ManagerObligationCard key={`${item.area.id}:${item.weekStart}`} item={item} />)}</div>}
    </ManagerAsyncStateView>
    {!query.isError && query.data && query.data.meta.totalPages > 1 && <ManagerPagination updating={query.isFetching} page={query.data.meta.page} totalPages={query.data.meta.totalPages} onPage={target => onPage?.(target)} label="Halaman kewajiban laporan" />}
  </div>;
}
