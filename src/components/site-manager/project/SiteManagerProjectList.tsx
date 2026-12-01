"use client";

import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFieldBootstrapQuery } from "@/hooks/field-bootstrap.hooks";

export function SiteManagerProjectList() {
  const query = useFieldBootstrapQuery();
  return <AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.areas}
    isEmpty={(areas) => areas.length === 0} onRetry={() => void query.refetch()}
    emptyTitle="Belum ada project kelolaan" emptyDescription="Project muncul setelah Area ditetapkan kepada Anda.">
    {(areas) => <div className="space-y-3">{areas.map(({ area, assignmentId, supervisor }) => (
      <Card key={assignmentId} className="rounded-2xl border-slate-200 bg-white shadow-sm"><CardHeader className="pb-2"><p className="text-xs font-semibold text-blue-800">{area.project.code} · {area.code}</p><CardTitle className="text-base">{area.project.name}</CardTitle></CardHeader><CardContent className="space-y-1 text-sm text-slate-600"><p>Area: {area.name}</p><p>Supervisor: {supervisor?.name ?? "Belum ditugaskan"}</p></CardContent></Card>
    ))}</div>}
  </AsyncStateView>;
}
