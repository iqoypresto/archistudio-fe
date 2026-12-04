"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteManagerReportDetail } from "@/components/site-manager/report/SiteManagerReportDetail";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import { useOfficeSiteManagerReportsQuery } from "@/hooks/site-manager-report.hooks";
import { cn } from "@/lib/utils";
import type { ListOfficeSiteManagerReportsQuery } from "@/types/api/site-manager-report.types";
import { OfficeSiteManagerReportFilters } from "./OfficeSiteManagerReportFilters";
import { OfficeSiteManagerReportTable } from "./OfficeSiteManagerReportTable";

const DEFAULT_FILTERS: ListOfficeSiteManagerReportsQuery = {
  page: 1,
  pageSize: 20,
  sortOrder: "desc",
};

function hasActiveFilters(filters: ListOfficeSiteManagerReportsQuery): boolean {
  return Boolean(
    filters.search ||
    filters.projectId ||
    filters.areaId ||
    filters.type ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.sortOrder === "asc",
  );
}

export function OfficeSiteManagerReportListView() {
  const [filters, setFilters] = useState<ListOfficeSiteManagerReportsQuery>(DEFAULT_FILTERS);
  const activeFilters = hasActiveFilters(filters);
  const query = useOfficeSiteManagerReportsQuery(filters, { keepPreviousData: true });

  const handlePatch = useCallback((patch: Partial<ListOfficeSiteManagerReportsQuery>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
  }, []);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Laporan Site Manager"
        titleSuffix={
          <PageInfoDialog
            title="Tentang Laporan Site Manager"
            description="Daftar laporan rutin dan mendesak yang dikirim oleh Site Manager dari seluruh area proyek."
          />
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="p-4 sm:px-5">
          <OfficeSiteManagerReportFilters
            filters={filters}
            onChange={handlePatch}
            onReset={handleReset}
          />
        </div>

        <AsyncStateView
          isLoading={query.isLoading}
          isError={query.isError}
          error={query.error}
          data={query.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => void query.refetch()}
          emptyTitle={activeFilters ? "Tidak ada laporan yang cocok dengan filter" : "Belum ada laporan terkirim"}
          emptyDescription={
            activeFilters
              ? "Coba ubah proyek, area, tipe laporan, periode tanggal, atau kata kunci pencarian."
              : "Laporan rutin dan mendesak yang dikirim oleh Site Manager akan muncul di sini."
          }
          emptyAction={
            activeFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : undefined
          }
        >
          {(res) => (
            <OfficeSiteManagerReportTable
              data={res.data}
              meta={res.meta}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={(pageSize) => setFilters((prev) => ({ ...prev, pageSize, page: 1 }))}
              isUpdating={query.isPlaceholderData}
            />
          )}
        </AsyncStateView>
      </section>
    </div>
  );
}

export function OfficeSiteManagerReportDetailView({ reportId }: { reportId: string }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Detail Laporan Site Manager"
        action={
          <Link
            href="/office/site-manager-reports"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10 gap-1.5 text-xs sm:h-9")}
          >
            <ArrowLeft className="size-3.5" /> Kembali ke Daftar
          </Link>
        }
      />
      <SiteManagerReportDetail reportId={reportId} surface="office" />
    </div>
  );
}
