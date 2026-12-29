"use client";
import Link from "next/link";
import { BriefcaseBusiness, CalendarDays, CalendarOff, ChevronRight, FileImage, HardHat, MapPin, MessageSquareText } from "lucide-react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { formatIdDate } from "@/shared/lib/formatters";
import { useManagedProject } from "../hooks/manager-project.hooks";

const STATUS_META: Record<string, { label: string; className: string }> = {
  BERJALAN: { label: "Berjalan", className: "is-running" },
  PERSIAPAN: { label: "Persiapan", className: "is-preparing" },
  SELESAI: { label: "Selesai", className: "is-completed" },
};

export function SiteManagerProjectDetailContent({ projectId }: { projectId: string }) {
  const query = useManagedProject(projectId);

  return (
    <ManagerAsyncStateView
      skeleton="project-detail"
      isPlaceholderData={query.isPlaceholderData}
      isFetching={query.isFetching}
      isLoading={query.isLoading}
      isError={query.isError}
      error={query.error}
      data={query.data}
      onRetry={() => void query.refetch()}
    >
      {p => {
        const status = STATUS_META[p.status] ?? { label: p.status, className: "is-completed" };
        return (
          <section className="manager-project-detail">
            <Card className="manager-project-card manager-project-summary-card">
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
                </div>
                <dl className="manager-project-meta-list">
                  <div>
                    <dt><BriefcaseBusiness aria-hidden /><span>Klien</span></dt>
                    <dd>{p.clientName || "—"}</dd>
                  </div>
                  <div>
                    <dt><MapPin aria-hidden /><span>Lokasi</span></dt>
                    <dd>{p.location || "—"}</dd>
                  </div>
                  <div>
                    <dt><CalendarDays aria-hidden /><span>Mulai Berjalan</span></dt>
                    <dd>{p.operationalStartDate ? formatIdDate(p.operationalStartDate) : "Belum dimulai"}</dd>
                  </div>
                  <div>
                    <dt><CalendarOff aria-hidden /><span>Hari Libur Rutin</span></dt>
                    <dd>{p.routineHolidayLabels?.length ? p.routineHolidayLabels.join(", ") : "Tidak ada"}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <div className="manager-project-doc-links">
              <Link href={`/fields/site-manager/projects/${projectId}/drawings`} className="manager-project-doc-link">
                <div className="manager-project-doc-top">
                  <span aria-hidden className="manager-project-doc-icon is-drawing"><FileImage /></span>
                  <span className="manager-project-count-badge" aria-label={`${p.drawingCount} dokumen`}>{p.drawingCount}</span>
                </div>
                <div className="manager-project-doc-bottom">
                  <span className="manager-project-doc-label">Drawing</span>
                  <ChevronRight aria-hidden className="manager-project-doc-chevron" />
                </div>
              </Link>
              <Link href={`/fields/site-manager/projects/${projectId}/comms`} className="manager-project-doc-link">
                <div className="manager-project-doc-top">
                  <span aria-hidden className="manager-project-doc-icon is-comms"><MessageSquareText /></span>
                  <span className="manager-project-count-badge" aria-label={`${p.commsCount} dokumen`}>{p.commsCount}</span>
                </div>
                <div className="manager-project-doc-bottom">
                  <span className="manager-project-doc-label">Comms</span>
                  <ChevronRight aria-hidden className="manager-project-doc-chevron" />
                </div>
              </Link>
            </div>

            <div className="manager-project-areas">
              <div className="manager-project-areas-heading">
                <h3>Daftar Area</h3>
                <span className="manager-project-count-badge">{p.areas.length}</span>
              </div>
              {p.areas.map(a => (
                <Card key={a.assignmentId} className="manager-project-card manager-area-item-card">
                  <CardContent className="manager-area-item-content">
                    <h4>{a.area.name}</h4>
                    <p className="manager-area-supervisor">
                      <HardHat aria-hidden />
                      <span>Supervisor: <strong>{a.supervisor?.name ?? "Belum ditugaskan"}</strong></span>
                    </p>
                    <p className="manager-area-date">
                      <CalendarDays aria-hidden />
                      <span>Ditugaskan sejak {formatIdDate(a.startsOn)}</span>
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      }}
    </ManagerAsyncStateView>
  );
}
