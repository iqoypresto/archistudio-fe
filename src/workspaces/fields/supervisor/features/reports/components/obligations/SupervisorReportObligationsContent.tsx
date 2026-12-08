"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { SupervisorPageLayout, SupervisorPageTitle } from "@/workspaces/fields/supervisor/shell/SupervisorPageLayout";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/shared/components/ui/button-group";
import { ServerPagination } from "@/shared/components/ui/ServerPagination";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useMyReportWorkItemsQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-report-obligations";
import type { SupervisorReportWorkFilter } from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";
import { ReportObligationCard } from "./ReportObligationCard";

export function SupervisorReportObligationsContent() {
  const [filter, setFilter] = useState<SupervisorReportWorkFilter>("ALL");
  const [page, setPage] = useState(1);
  const workItemsQuery = useMyReportWorkItemsQuery({ status: filter, page, pageSize: 10 });
  const isRefreshing = workItemsQuery.isFetching;

  function refreshList() {
    void workItemsQuery.refetch();
  }

  function updateFilter(value: string | null) {
    if (value !== "ALL" && value !== "LATE" && value !== "MISSING") return;
    setFilter(value);
    setPage(1);
  }

  const emptyTitle = filter === "LATE"
    ? "Belum ada laporan terlambat"
    : filter === "MISSING"
      ? "Belum ada laporan yang belum dikirim"
      : "Tidak ada laporan yang perlu ditindaklanjuti";
  const emptyDescription = filter === "LATE"
    ? "Laporan yang dikirim setelah batas waktu akan muncul di sini."
    : filter === "MISSING"
      ? "Kewajiban laporan yang tanggalnya sudah lewat akan muncul di sini."
      : "Kewajiban yang belum dikirim dan laporan terlambat akan muncul di sini.";

  return (
    <SupervisorPageLayout
      headerContent={<SupervisorPageTitle>Laporan</SupervisorPageTitle>}
      overlap="raised"
    >
      <div className="space-y-5">
        <ButtonGroup aria-label="Filter dan segarkan daftar laporan" className="w-full rounded-2xl border border-[var(--project-border)] bg-[var(--project-surface)] p-1 shadow-[var(--project-card-shadow)]">
          <ButtonGroup aria-label="Filter daftar laporan" className="min-w-0 flex-1">
            <Button
              type="button"
              variant="ghost"
              aria-pressed={filter === "ALL"}
              onClick={() => updateFilter("ALL")}
              className={`h-11 min-w-0 flex-1 rounded-xl px-1 text-xs font-semibold ${filter === "ALL" ? "bg-[var(--project-action)] text-white shadow-sm hover:bg-[var(--project-action-hover)]" : "text-[var(--project-text-secondary)] hover:bg-[var(--project-canvas)]"}`}
            >
              Semua
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-pressed={filter === "LATE"}
              onClick={() => updateFilter("LATE")}
              className={`h-11 min-w-0 flex-1 rounded-xl px-1 text-xs font-semibold ${filter === "LATE" ? "bg-[var(--project-action)] text-white shadow-sm hover:bg-[var(--project-action-hover)]" : "text-[var(--project-text-secondary)] hover:bg-[var(--project-canvas)]"}`}
            >
              Terlambat
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-pressed={filter === "MISSING"}
              onClick={() => updateFilter("MISSING")}
              className={`h-11 min-w-0 flex-1 rounded-xl px-1 text-xs font-semibold ${filter === "MISSING" ? "bg-[var(--project-action)] text-white shadow-sm hover:bg-[var(--project-action-hover)]" : "text-[var(--project-text-secondary)] hover:bg-[var(--project-canvas)]"}`}
            >
              Belum dikirim
            </Button>
          </ButtonGroup>
          <ButtonGroupSeparator className="mx-1 h-9 w-px bg-[var(--project-border)]" />
          <ButtonGroup>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={refreshList}
              disabled={isRefreshing}
              className="size-11 rounded-lg text-[var(--project-action)] hover:bg-[var(--project-canvas)] hover:text-[var(--project-action-hover)]"
              aria-label="Segarkan daftar laporan"
            >
              <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
          </ButtonGroup>
        </ButtonGroup>

        <AsyncStateView
          isLoading={workItemsQuery.isLoading}
          isError={workItemsQuery.isError}
          error={workItemsQuery.error}
          data={workItemsQuery.data}
          isEmpty={(result) => result.data.length === 0}
          onRetry={() => void workItemsQuery.refetch()}
          loadingFallback={<div className="space-y-3" aria-busy="true" aria-label="Memuat daftar laporan"><Skeleton className="h-36 w-full rounded-2xl" /><Skeleton className="h-36 w-full rounded-2xl" /></div>}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
        >
          {(result) => (
            <div className="space-y-3">
              {result.data.map((item) => <ReportObligationCard key={item.id} item={item} />)}
              <ServerPagination meta={result.meta} onPageChange={setPage} isUpdating={workItemsQuery.isPlaceholderData} />
            </div>
          )}
        </AsyncStateView>
      </div>
    </SupervisorPageLayout>
  );
}
