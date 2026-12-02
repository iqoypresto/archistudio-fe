"use client";

import Link from "next/link";
import { useFieldBootstrapQuery } from "@/hooks/field-bootstrap.hooks";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteManagerHomeContent() {
  const query = useFieldBootstrapQuery();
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
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-600">Area aktif</p>
              <h2 className="text-xl font-bold">{data.areas.length} area</h2>
            </div>
            <Link href="/site-manager/reports" className={cn(buttonVariants(), "min-h-12 rounded-xl bg-blue-950 hover:bg-blue-900")}>
              Laporan
            </Link>
          </div>
          {data.areas.map(({ assignmentId, area, startsOn, supervisor }) => (
            <Card key={assignmentId} className="rounded-2xl border-slate-200 bg-white shadow-sm">
              <CardHeader className="pb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">{area.project.code} · {area.code}</p>
                <CardTitle className="text-lg">{area.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-600">{area.project.name}</p>
                <p className="text-sm text-slate-600">Supervisor: <span className="font-medium text-slate-900">{supervisor?.name ?? "Belum ditugaskan"}</span></p>
                <p className="text-xs text-slate-500">Penugasan aktif sejak {startsOn}</p>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </AsyncStateView>
  );
}
