"use client";

import type { ReactNode } from "react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { useSiteManagerReportObligationsQuery } from "../hooks/site-manager-report.hooks";
import { ManagerUrgentBanner } from "./ManagerUrgentBanner";
import { ManagerObligationCard } from "./ManagerObligationCard";
import { ManagerPagination } from "../../../shell/ManagerPagination";

export function SiteManagerObligationList({ filters = {}, onPage, projectFilter }: { projectFilter?: ReactNode; filters?: { projectId?: string; page?: number }; onPage?: (page: number) => void }) {
  const query = useSiteManagerReportObligationsQuery(filters);
  const bootstrapQuery = useSiteManagerBootstrapQuery();
  const areas = bootstrapQuery.data?.areas ?? [];
  const scopedAreas = filters.projectId ? areas.filter(item => item.area.project.id === filters.projectId) : areas;
  const hasRunningProject = scopedAreas.some(item => item.area.project.status === "BERJALAN");
  const isOnlyPreparing = scopedAreas.length > 0 && !hasRunningProject && scopedAreas.some(item => item.area.project.status === "PERSIAPAN");
  return <div className="manager-obligations">
    {hasRunningProject && <ManagerUrgentBanner />}
    <div className="manager-obligation-toolbar"><h2>Daftar Kewajiban</h2>{projectFilter}</div>
    <ManagerAsyncStateView skeleton="cards" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.items}
      isEmpty={items => items.length === 0} onRetry={() => void query.refetch()}
      emptyTitle={isOnlyPreparing ? "Proyek masih berstatus Persiapan" : "Tidak ada kewajiban pada pilihan ini"}
      emptyDescription={isOnlyPreparing
        ? "Laporan mingguan dan laporan mendesak dibuka setelah Owner mengubah status menjadi Berjalan."
        : "Pilih project lain untuk memeriksa kewajiban laporan Anda."}>
      {items => <div className="manager-obligation-list">{items.map(item => <ManagerObligationCard key={`${item.area.id}:${item.weekStart}`} item={item} />)}</div>}
    </ManagerAsyncStateView>
    {!query.isError && query.data && query.data.meta.totalPages > 1 && <ManagerPagination updating={query.isFetching} page={query.data.meta.page} totalPages={query.data.meta.totalPages} onPage={target => onPage?.(target)} label="Halaman kewajiban laporan" />}
  </div>;
}
