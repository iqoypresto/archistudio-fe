"use client";
import { useState } from "react";
import Link from "next/link";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useManagedProjects } from "../hooks/manager-project.hooks";
export function SiteManagerProjectList() {
 const [page, setPage] = useState(1); const query = useManagedProjects(page);
 return <section className="space-y-4"><ManagerAsyncStateView skeleton="cards" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.data} isEmpty={items => !items.length} onRetry={() => void query.refetch()} emptyTitle="Belum ada project kelolaan">
 {items => <div className="space-y-3">{items.map(p => <Card key={p.id}><CardHeader><CardTitle>{p.code} · {p.name}</CardTitle></CardHeader><CardContent className="space-y-2"><p>{p.areaCount} area · {p.supervisorCount} Supervisor</p><p>{p.unassignedSupervisorCount} area belum ditugaskan Supervisor</p><Button nativeButton={false} variant="outline" className="bg-surface border-input hover:bg-accent" render={<Link href={`/fields/site-manager/projects/${p.id}`} />}>Detail project</Button></CardContent></Card>)}</div>}
 </ManagerAsyncStateView>{!query.isError && query.data && query.data.meta.totalPages > 1 && <div className="flex justify-between"><Button variant="outline" disabled={query.isFetching || !query.data.meta.hasPreviousPage} onClick={() => setPage(page - 1)}>Sebelumnya</Button><span>{query.data.meta.page}/{query.data.meta.totalPages}</span><Button variant="outline" disabled={query.isFetching || !query.data.meta.hasNextPage} onClick={() => setPage(page + 1)}>Berikutnya</Button></div>}</section>;
}
