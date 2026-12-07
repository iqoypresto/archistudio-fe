"use client";

import Link from "next/link";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { cn } from "@/shared/lib/cn";

export function SiteManagerProjectList() {
  const query = useSiteManagerBootstrapQuery();
  return <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.areas}
    isEmpty={(areas) => areas.length === 0} onRetry={() => void query.refetch()}
    emptyTitle="Belum ada project kelolaan" emptyDescription="Project muncul setelah Area ditetapkan kepada Anda.">
    {(areas) => (
      <div className="space-y-3">
        {areas.map(({ area, assignmentId, supervisor }) => (
          <Card key={assignmentId} className="rounded-2xl border-0 bg-surface py-0 text-text-primary shadow-none ring-1 ring-border">
            <CardHeader className="gap-1 px-4 pt-4 pb-3">
              <p className="text-xs font-medium text-text-secondary">{area.project.code} · {area.code}</p>
              <CardTitle className="text-lg font-semibold tracking-tight text-text-primary">
                <Link className="underline-offset-4 hover:underline" href={`/fields/site-manager/projects/${area.project.id}`}>{area.project.name}</Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <dl className="grid gap-x-4 gap-y-3 border-t border-border pt-3 text-sm min-[380px]:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-text-secondary">Area:</dt>
                  <dd className="mt-1 break-words font-medium text-text-primary">{area.name}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-text-secondary">Supervisor:</dt>
                  <dd className="mt-1">
                    <span className={cn(
                      "inline-flex max-w-full break-words text-sm font-medium",
                      supervisor ? "text-text-primary" : "rounded-full bg-status-warning-bg px-2 py-1 text-status-warning-fg",
                    )}>
                      {supervisor?.name ?? "Belum ditugaskan"}
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        ))}
      </div>
    )}
  </AsyncStateView>;
}
