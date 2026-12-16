"use client";
import Link from "next/link";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/shared/components/ui/card";
import { formatIdDate } from "@/shared/lib/formatters";
import { useManagedProject } from "../hooks/manager-project.hooks";
export function SiteManagerProjectDetailContent({ projectId }: { projectId: string }) {
 const query = useManagedProject(projectId);
 return <ManagerAsyncStateView skeleton="project-detail" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()}>
 {p => <section className="space-y-4"><h2 className="text-lg font-semibold">{p.code} · {p.name}</h2><p>{p.areaCount} area kelolaan · {p.supervisorCount} Supervisor</p>
 <div className="grid grid-cols-2 gap-2"><Button nativeButton={false} variant="outline" className="bg-surface border-input hover:bg-accent" render={<Link href={`/fields/site-manager/projects/${projectId}/drawings`} />}>Drawing ({p.drawingCount})</Button><Button nativeButton={false} variant="outline" className="bg-surface border-input hover:bg-accent" render={<Link href={`/fields/site-manager/projects/${projectId}/comms`} />}>Comms ({p.commsCount})</Button></div>
 {p.areas.map(a => <Card key={a.assignmentId}><CardHeader><CardTitle>{a.area.code} · {a.area.name}</CardTitle></CardHeader><CardContent><p>Supervisor: {a.supervisor?.name ?? "Belum ditugaskan"}</p><p>Penugasan SM sejak {formatIdDate(a.startsOn)}</p></CardContent></Card>)}</section>}
 </ManagerAsyncStateView>;
}
