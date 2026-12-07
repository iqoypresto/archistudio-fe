"use client";

import Link from "next/link";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";

export function SiteManagerHomeContent() {
  const query = useSiteManagerBootstrapQuery();
  return (
    <AsyncStateView
      isLoading={query.isLoading}
      isError={query.isError}
      error={query.error}
      data={query.data}
      isEmpty={(data) => data.areas.length === 0}
      onRetry={() => void query.refetch()}
      emptyTitle="Belum ada area kelolaan"
      emptyDescription="Area akan muncul setelah Owner menetapkan Site Manager."
    >
      {(data) => (
        <section aria-label="Area kelolaan" className="space-y-4">
          <div className="flex items-end justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <div>
              <p className="text-sm font-medium text-text-secondary">Area aktif</p>
              <h2 className="text-2xl font-semibold tracking-tight text-text-primary">{data.areas.length} area</h2>
            </div>
            <Link href="/fields/site-manager/reports" className={cn(buttonVariants(), "min-h-11 shrink-0 rounded-lg bg-primary px-4 text-primary-foreground shadow-sm hover:bg-primary-hover")}>
              Laporan
            </Link>
          </div>
          <div className="space-y-3">
            {data.areas.map(({ assignmentId, area, startsOn, supervisor }) => (
              <Card key={assignmentId} className="rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1 ring-border">
                <CardHeader className="gap-1 px-4 pt-4 pb-3">
                  <p className="text-xs font-medium text-text-secondary">{area.project.code} · {area.code}</p>
                  <CardTitle className="text-lg font-semibold tracking-tight text-text-primary">{area.name}</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <dl className="grid gap-x-4 gap-y-3 border-t border-border pt-3 text-sm min-[380px]:grid-cols-2">
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-text-secondary">Project</dt>
                      <dd className="mt-1 break-words font-medium text-text-primary">{area.project.name}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-text-secondary">Supervisor</dt>
                      <dd className="mt-1">
                        <span className={cn(
                          "inline-flex max-w-full break-words text-sm font-medium",
                          supervisor ? "text-text-primary" : "rounded-full bg-status-warning-bg px-2 py-1 text-status-warning-fg",
                        )}>
                          {supervisor?.name ?? "Belum ditugaskan"}
                        </span>
                      </dd>
                    </div>
                    <div className="min-[380px]:col-span-2">
                      <dt className="text-xs font-medium text-text-secondary">Penugasan aktif sejak</dt>
                      <dd className="mt-1 text-sm text-text-secondary">{startsOn}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </AsyncStateView>
  );
}
