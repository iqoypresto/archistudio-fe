"use client";
import { useState } from "react";
import Link from "next/link";
import { AsyncStateView } from "@/shared/components/ui/AsyncStateView";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { useManagedProjects } from "../hooks/manager-project.hooks";
export function SiteManagerProjectList() {
 const [page, setPage] = useState(1); const query = useManagedProjects(page);
 return <section className="space-y-4"><AsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data?.data} isEmpty={items => !items.length} onRetry={() => void query.refetch()} emptyTitle="Belum ada project kelolaan">
 {items => <div className="space-y-3">{items.map(p => <Card key={p.id}><CardHeader><CardTitle>{p.code} · {p.name}</CardTitle></CardHeader><CardContent className="space-y-2"><p>{p.areaCount} area · {p.supervisorCount} Supervisor</p><p>{p.unassignedSupervisorCount} area belum ditugaskan Supervisor</p><Link href={`/fields/site-manager/projects/${p.id}`} className={buttonVariants({ variant: "outline" })}>Detail project</Link></CardContent></Card>)}</div>}
 </AsyncStateView>{query.data && query.data.meta.totalPages > 1 && <div className="flex justify-between"><Button variant="outline" disabled={!query.data.meta.hasPreviousPage} onClick={() => setPage(page - 1)}>Sebelumnya</Button><span>{page}/{query.data.meta.totalPages}</span><Button variant="outline" disabled={!query.data.meta.hasNextPage} onClick={() => setPage(page + 1)}>Berikutnya</Button></div>}</section>;
}
