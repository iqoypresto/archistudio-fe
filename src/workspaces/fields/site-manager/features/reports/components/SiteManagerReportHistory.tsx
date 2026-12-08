"use client";

import Link from "next/link";
import { useState } from "react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { useSiteManagerReportHistoryQuery } from "@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks";
import type { ApiSurface } from "@/core/api/api-surface";
import { cn } from "@/shared/lib/cn";

function formatSubmittedAt(iso: string): string {
  return `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso))} WIB`;
}

export function SiteManagerReportHistory({ surface = "fields/site-manager" }: { surface?: ApiSurface }) {
  const [page, setPage] = useState(1);
  const query = useSiteManagerReportHistoryQuery(page, 20, surface);
  const detailBaseHref = surface === "office" ? "/office/site-manager-reports" : "/fields/site-manager/reports";

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
      <AsyncStateView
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
            <ul className="divide-y divide-border/70">
              {items.map((item) => {
                const isUrgent = item.type === "URGENT";
                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-surface-active/40 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusIndicator tone={isUrgent ? "warning" : "info"}>
                          {isUrgent ? "Mendesak" : "Rutin"}
                        </StatusIndicator>
                        <span className="text-xs text-text-muted">{formatSubmittedAt(item.submittedAt)}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-text-primary sm:text-base">
                        {item.area.project.code} · {item.area.name}
                      </h2>
                      {item.bodyBlocks[0]?.text && (
                        <p className="line-clamp-2 text-xs text-text-secondary sm:text-sm">
                          {item.bodyBlocks[0].text}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`${detailBaseHref}/${item.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-10 shrink-0 text-xs sm:h-9",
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
                >
                  Berikutnya
                </Button>
              </div>
            )}
          </>
        )}
      </AsyncStateView>
    </section>
  );
}
