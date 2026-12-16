"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Image as ImageIcon, User } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { CachedAsyncStateView } from "@/shared/components/ui/CachedAsyncStateView";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { useOfficeSiteManagerReportHistoryQuery } from "@/workspaces/office/features/site-manager-reports/hooks/site-manager-report.hooks";
import type {
  SiteManagerReportListItem,
  SiteManagerReportType,
} from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { cn } from "@/shared/lib/cn";
import { formatIdDate } from "@/shared/lib/formatters";
import { OfficeSiteManagerReportFilters } from "./OfficeSiteManagerReportFilters";

function formatSubmittedAt(iso: string): string {
  return `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso))} WIB`;
}

function formatReportPeriod(item: SiteManagerReportListItem): string | null {
  if (item.type === "WEEKLY" && item.routineWeekStart) {
    return `Pekan ${formatIdDate(item.routineWeekStart)}`;
  }
  if (item.type === "URGENT" && item.eventDate) {
    return `Kejadian ${formatIdDate(item.eventDate)}`;
  }
  return null;
}

export function OfficeSiteManagerReportHistory() {
  const [projectId, setProjectId] = useState<string | undefined>(undefined);
  const [type, setType] = useState<SiteManagerReportType | undefined>(undefined);
  const [page, setPage] = useState(1);

  const query = useOfficeSiteManagerReportHistoryQuery({ projectId, type, page, pageSize: 20 });
  const detailBaseHref = "/office/site-manager-reports";
  const hasFilters = Boolean(projectId || type);

  function handleReset() {
    setProjectId(undefined);
    setType(undefined);
    setPage(1);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
      <OfficeSiteManagerReportFilters
        projectId={projectId}
        type={type}
        onProjectChange={(next) => { setProjectId(next); setPage(1); }}
        onTypeChange={(next) => { setType(next); setPage(1); }}
        onReset={handleReset}
      />

      <CachedAsyncStateView
        isLoading={query.isLoading}
        isError={query.isError}
        isFetching={query.isFetching}
        isPlaceholderData={query.isPlaceholderData}
        error={query.error}
        data={query.data?.data}
        isEmpty={(items) => items.length === 0}
        onRetry={() => void query.refetch()}
        noticeClassName="border-b border-border/70 bg-canvas/50 px-4 py-2 text-xs text-text-muted sm:px-5"
        emptyTitle={hasFilters ? "Tidak ada laporan yang cocok" : "Belum ada laporan terkirim"}
        emptyDescription={
          hasFilters
            ? "Coba ubah proyek atau tipe laporan untuk melihat data lainnya."
            : "Laporan rutin dan mendesak yang sudah dikirim akan muncul di sini."
        }
        emptyAction={
          hasFilters ? (
            <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-11 sm:h-9">
              Reset Filter
            </Button>
          ) : undefined
        }
      >
        {(items) => (
          <>
            <ul className="divide-y divide-border/70">
              {items.map((item) => {
                const isUrgent = item.type === "URGENT";
                const project = item.project ?? item.area.project;
                const periodLabel = formatReportPeriod(item);
                const summaryText = item.preview || item.bodyBlocks?.[0]?.text;
                const photoCount = item.photoCount ?? item.photos?.length ?? 0;

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-surface-active/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusIndicator tone={isUrgent ? "warning" : "info"}>
                          {isUrgent ? "Mendesak" : "Rutin Mingguan"}
                        </StatusIndicator>
                        {item.late && (
                          <StatusIndicator tone="danger">Terlambat</StatusIndicator>
                        )}
                        <span className="text-xs text-text-muted">
                          {formatSubmittedAt(item.submittedAt)}
                        </span>
                      </div>

                      <h2 className="text-sm font-semibold text-text-primary sm:text-base">
                        {project.code} · {project.name} — {item.area.name}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                        {item.author?.name && (
                          <span className="inline-flex items-center gap-1 text-text-secondary">
                            <User className="size-3.5 text-text-muted" aria-hidden="true" />
                            {item.author.name}
                          </span>
                        )}
                        {periodLabel && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5 text-text-muted" aria-hidden="true" />
                            {periodLabel}
                          </span>
                        )}
                        {photoCount > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="size-3.5 text-text-muted" aria-hidden="true" />
                            {photoCount} foto
                          </span>
                        )}
                      </div>

                      {summaryText && (
                        <p className="line-clamp-2 text-xs text-text-secondary sm:text-sm">
                          {summaryText}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`${detailBaseHref}/${item.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-11 shrink-0 text-xs sm:h-9",
                      )}
                    >
                      Lihat Detail
                    </Link>
                  </li>
                );
              })}
            </ul>

            {query.data && query.data.meta.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs sm:px-5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                  className="h-11 sm:h-9"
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
                  onClick={() => setPage((value) => value + 1)}
                  className="h-11 sm:h-9"
                >
                  Berikutnya
                </Button>
              </div>
            )}
          </>
        )}
      </CachedAsyncStateView>
    </section>
  );
}
