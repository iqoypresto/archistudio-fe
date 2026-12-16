"use client";

import { useEffect, useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import type { SupervisorHistoryFilters } from "./supervisor-history.types";
import { SupervisorHistoryControls } from "./SupervisorHistoryControls";
import { SupervisorHistoryResults } from "./SupervisorHistoryResults";

const HISTORY_PAGE_SIZE = 10;

export function SupervisorHistoryContent() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SupervisorHistoryFilters>({});
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const next = searchInput.trim();
    if (next === search) return;
    const timeout = window.setTimeout(() => {
      setSearch(next);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput, search]);

  const historyQuery = useMyReportHistoryQuery({
    scope: "own",
    page,
    pageSize: HISTORY_PAGE_SIZE,
    search: search || undefined,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    sortBy: "reportDate",
    sortOrder: filters.sortOrder ?? "desc",
  });

  function applyFilters(nextFilters: SupervisorHistoryFilters) {
    setFilters(nextFilters);
    setPage(1);
  }

  function clearSearchAndFilters() {
    setFilters({});
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  return (
    <SupervisorPageLayout
      headerContent={<SupervisorPageTitle>Riwayat Laporan</SupervisorPageTitle>}
      overlap="raised"
    >
      <div className="space-y-5">
        <SupervisorHistoryControls
          search={searchInput}
          filters={filters}
          onSearchChange={setSearchInput}
          onApplyFilters={applyFilters}
        />
        <SupervisorHistoryResults
          query={historyQuery}
          filters={filters}
          search={search}
          onPageChange={setPage}
          onClearFilters={clearSearchAndFilters}
        />
      </div>
    </SupervisorPageLayout>
  );
}
