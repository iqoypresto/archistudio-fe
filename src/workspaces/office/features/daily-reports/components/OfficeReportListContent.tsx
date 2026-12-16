"use client";

import { useCallback, useEffect, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CachedAsyncStateView } from "@/shared/components/ui/CachedAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { PageHeader } from "@/shared/components/ui/PageHeader";
import { PageInfoDialog } from "@/shared/components/ui/PageInfoDialog";
import { useOfficeReportsQuery } from "@/workspaces/office/features/daily-reports/hooks/report.hooks";
import {
  DEFAULT_OFFICE_REPORT_FILTERS,
  hasActiveOfficeReportFilters,
  parseOfficeReportSearchParams,
  serializeOfficeReportQuery,
} from "@/workspaces/office/features/daily-reports/lib/office-report-query";
import { useAuthStore } from "@/core/auth/auth.store";
import type { ListReportsQuery } from "@/workspaces/office/features/daily-reports/types/report.types";
import { OfficeReportFilters } from "./OfficeReportFilters";
import { OfficeReportTable } from "./OfficeReportTable";
import { ReportPdfExportControl } from "./ReportPdfExportControl";

export function OfficeReportListContent() {
  const role = useAuthStore((state) => state.user?.role);
  const canExport = role === "OWNER" || role === "ADMIN";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => parseOfficeReportSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const hasFilters = hasActiveOfficeReportFilters(filters);

  useEffect(() => {
    if (!searchParams.has("view") && !searchParams.has("archiveState")) return;
    const clean = serializeOfficeReportQuery(filters);
    router.replace(clean ? `${pathname}?${clean}` : pathname, { scroll: false });
  }, [filters, pathname, router, searchParams]);

  const updateUrl = useCallback(
    (next: ListReportsQuery) => {
      const qs = serializeOfficeReportQuery(next);
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const handleFilterPatch = useCallback(
    (patch: Partial<ListReportsQuery>) => {
      updateUrl({ ...filters, ...patch, page: 1 });
    },
    [filters, updateUrl],
  );

  const handleReset = useCallback(() => {
    updateUrl(DEFAULT_OFFICE_REPORT_FILTERS);
  }, [updateUrl]);

  const reportsQuery = useOfficeReportsQuery(filters, true, { keepPreviousData: true });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Laporan Harian"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Harian"
            description="Satu daftar historis seluruh laporan harian lapangan beserta dokumentasi foto dan status keterlambatan."
          />
        }
        action={canExport ? <ReportPdfExportControl /> : undefined}
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="p-4 sm:px-5">
          <OfficeReportFilters
            filters={filters}
            onChange={handleFilterPatch}
            onReset={handleReset}
          />
        </div>

        <CachedAsyncStateView
          isLoading={reportsQuery.isLoading}
          isFetching={reportsQuery.isFetching}
          isPlaceholderData={reportsQuery.isPlaceholderData}
          isError={reportsQuery.isError}
          error={reportsQuery.error}
          data={reportsQuery.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => reportsQuery.refetch()}
          noticeClassName="border-t border-border bg-surface-active/60 px-4 py-2 text-xs text-text-secondary sm:px-5"
          emptyTitle={hasFilters ? "Tidak ada laporan yang cocok dengan filter" : "Belum ada laporan harian"}
          emptyDescription={
            hasFilters
              ? "Coba ubah proyek, area, rentang tanggal, tipe, atau kata kunci pencarian."
              : "Laporan harian yang dikirim Supervisor dari lapangan akan muncul di sini."
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-11 sm:h-9">
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(res) => (
            <OfficeReportTable
              data={res.data}
              meta={res.meta}
              bare
              onPageChange={(page) => updateUrl({ ...filters, page })}
              onPageSizeChange={(pageSize) => updateUrl({ ...filters, pageSize, page: 1 })}
              isUpdating={reportsQuery.isPlaceholderData}
            />
          )}
        </CachedAsyncStateView>
      </section>
    </div>
  );
}
