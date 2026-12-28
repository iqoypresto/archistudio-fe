"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight, HardHat, MapPin, TriangleAlert } from "lucide-react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { ManagerPagination } from "@/workspaces/fields/site-manager/shell/ManagerPagination";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { useManagedProjects } from "../hooks/manager-project.hooks";

const STATUS_META: Record<string, { label: string; className: string }> = {
  BERJALAN: { label: "Berjalan", className: "is-running" },
  PERSIAPAN: { label: "Persiapan", className: "is-preparing" },
  SELESAI: { label: "Selesai", className: "is-completed" },
};

export function SiteManagerProjectList() {
  const [page, setPage] = useState(1);
  const query = useManagedProjects(page);

  return (
    <section className="manager-projects-list" aria-label="Daftar proyek kelolaan">
      <ManagerAsyncStateView
        skeleton="cards"
        isPlaceholderData={query.isPlaceholderData}
        isFetching={query.isFetching}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        data={query.data?.data}
        isEmpty={items => !items.length}
        onRetry={() => void query.refetch()}
        emptyTitle="Belum ada proyek"
        emptyDescription="Proyek yang ditugaskan kepada Anda akan muncul di sini."
      >
        {items => (
          <div className="manager-projects-stack">
            {items.map(p => {
              const status = STATUS_META[p.status] ?? { label: p.status, className: "is-completed" };
              return (
                <Card key={p.id} className="manager-project-card manager-projects-card">
                  <Link href={`/fields/site-manager/projects/${p.id}`} className="manager-project-link" aria-label={`Lihat detail proyek ${p.name}`}>
                    <CardContent className="manager-projects-card-content">
                      <div className="manager-projects-card-head">
                        <h2>{p.name}</h2>
                        <Badge variant="outline" className={`manager-project-status-pill ${status.className}`}>
                          {status.label}
                        </Badge>
                      </div>
                      <div className="manager-projects-card-meta">
                        <span><MapPin aria-hidden />{p.areaCount} Area</span>
                        <span><HardHat aria-hidden />{p.supervisorCount} Supervisor</span>
                        <ChevronRight aria-hidden className="manager-projects-chevron" />
                      </div>
                      {p.unassignedSupervisorCount > 0 && (
                        <Badge variant="outline" className="manager-project-warning">
                          <TriangleAlert aria-hidden />{p.unassignedSupervisorCount} area belum ada Supervisor
                        </Badge>
                      )}
                    </CardContent>
                  </Link>
                </Card>
              );
            })}
          </div>
        )}
      </ManagerAsyncStateView>
      {!query.isError && query.data && query.data.meta.totalPages > 1 && (
        <ManagerPagination
          updating={query.isFetching}
          page={query.data.meta.page}
          totalPages={query.data.meta.totalPages}
          onPage={setPage}
          label="Halaman daftar proyek"
        />
      )}
    </section>
  );
}
