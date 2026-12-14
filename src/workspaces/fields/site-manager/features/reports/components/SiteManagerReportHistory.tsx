"use client";

import { useState } from "react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { ManagerHistoryCard } from "./ManagerHistoryCard";
import { ManagerPagination } from "../../../shell/ManagerPagination";
import { useSiteManagerReportHistoryQuery } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/core/api/api-surface";

export function SiteManagerReportHistory({ surface = "fields/site-manager", filters = {}, currentPage, onPage }: { surface?: ApiSurface; filters?: { projectId?: string; type?: string }; currentPage?: number; onPage?: (p: number) => void }) {
  const [localPage, setLocalPage] = useState(1);
  const page = currentPage ?? localPage;
  const setPage = (value: number) => onPage ? onPage(value) : setLocalPage(value);
  const query = useSiteManagerReportHistoryQuery(page, 20, surface, filters);
  const detailBaseHref = surface === "office" ? "/office/site-manager-reports" : "/fields/site-manager/reports";

  return (
    <section className="manager-report-history tabular-nums">
      <ManagerAsyncStateView skeleton={surface === "office" ? false : "cards"} isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data?.data}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void query.refetch()}
        emptyTitle="Belum ada laporan terkirim"
        emptyDescription="Laporan rutin dan mendesak yang sudah dikirim akan muncul di sini."
      >
        {(items) => (
          <>
            <ul className="manager-history-list" aria-label="Riwayat laporan terkirim">
              {items.map(item => <li key={item.id}><ManagerHistoryCard item={item} detailBaseHref={detailBaseHref} /></li>)}
            </ul>

            {!query.isError && query.data && query.data.meta.totalPages > 1 && (surface !== "office" ?
              <ManagerPagination updating={query.isFetching} page={query.data?.meta.page ?? page} totalPages={query.data.meta.totalPages} onPage={setPage} label="Halaman riwayat laporan" /> :
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs sm:px-5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Sebelumnya
                </Button>
                <span className="text-text-muted">
                  Hal {page} / {query.data.meta.totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!query.data.meta.hasNextPage}
                  onClick={() => setPage(page + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            )}
          </>
        )}
      </ManagerAsyncStateView>
    </section>
  );
}
