import Link from "next/link";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import type { SiteManagerBootstrap } from "../types/site-manager-bootstrap.types";
import { managerProjectSupervisors } from "../lib/manager-home-display";

export function ManagerHomeProjects({ data }: { data: SiteManagerBootstrap }) {
  return (
    <section className="manager-home-projects" aria-labelledby="manager-projects-title">
      <div className="manager-section-heading">
        <h2 id="manager-projects-title" className="manager-section-title">Proyek Aktif</h2>
        <Link href="/fields/site-manager/projects">Lihat Semua</Link>
      </div>
      {!data.projects.length && <p className="manager-project-empty">Belum ada proyek aktif. Kewajiban susulan tetap tersedia di Laporan.</p>}
      {data.projects.map(project => {
        const supervisors = managerProjectSupervisors(data.areas, project.id);
        return (
          <Card key={project.id} className="manager-project-card">
            <Link href={`/fields/site-manager/projects/${project.id}`} className="manager-project-link">
              <CardContent className="manager-project-content">
                <div className="manager-project-meta">
                  <h3>{project.name}</h3>
                  <span>{project.areaCount} Area<ChevronRight aria-hidden /></span>
                </div>
                <p>Supervisor: <strong>{supervisors || "Belum ditugaskan"}</strong></p>
                {project.unassignedSupervisorCount > 0 && (
                  <Badge variant="outline" className="manager-project-warning">
                    <TriangleAlert aria-hidden />{project.unassignedSupervisorCount} area belum ada Supervisor
                  </Badge>
                )}
              </CardContent>
            </Link>
          </Card>
        );
      })}
    </section>
  );
}
