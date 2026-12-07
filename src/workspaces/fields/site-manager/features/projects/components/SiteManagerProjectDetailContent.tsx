"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useSiteManagerBootstrapQuery } from "@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap";
import { cn } from "@/shared/lib/cn";

export function SiteManagerProjectDetailContent({ projectId }: { projectId: string }) {
  const query = useSiteManagerBootstrapQuery();
  const projectAreas = query.data?.areas.filter(({ area }) => area.project.id === projectId);
  const project = projectAreas?.[0]?.area.project;

  return (
    <section className="space-y-4 p-4">
      <Link href="/fields/site-manager/projects" className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
        <ArrowLeft className="size-4" />
        Kembali ke project
      </Link>
      <AsyncStateView
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={projectAreas}
        isEmpty={(areas) => areas.length === 0}
        onRetry={() => void query.refetch()}
        emptyTitle="Project tidak ditemukan"
        emptyDescription="Project ini tidak termasuk penugasan Site Manager Anda."
      >
        {(areas) => (
          <div className="space-y-4">
            <header className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-xs text-text-secondary">{project?.code}</p>
              <h1 className="mt-1 text-xl font-semibold text-text-primary">{project?.name}</h1>
            </header>
            <div className="space-y-3">
              {areas.map(({ area, assignmentId, supervisor }) => (
                <Card key={assignmentId} className="rounded-2xl border-border bg-surface">
                  <CardHeader>
                    <CardTitle>{area.code} · {area.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-text-secondary">
                    Supervisor: {supervisor?.name ?? "Belum ditugaskan"}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </AsyncStateView>
    </section>
  );
}
