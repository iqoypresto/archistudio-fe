"use client";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";

import Link from "next/link";
import { CalendarDays, ChevronRight, FileImage, MapPin, MessageCircle, Users } from "lucide-react";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { projectStatusLabel } from "@/workspaces/fields/supervisor/features/projects/utils/project-status";
import { formatIdDate } from "@/shared/lib/formatters";
import type { ProjectAreaSummary, ProjectDetail } from "@/workspaces/fields/supervisor/features/projects/types/project.types";

interface Props {
  project?: ProjectDetail;
  areas?: ProjectAreaSummary[];
  drawingCount: number | null;
  commsCount: number | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  onRetry: () => void;
  canAccessComms: boolean;
  isSiteManager: boolean;
}

export function SupervisorProjectDetail(props: Props) {
  const { project, areas, drawingCount, commsCount, isLoading, isError, error, onRetry } = props;

  return (
    <div className="space-y-5 text-[var(--project-text-heading)]">
      <AsyncStateView loadingFallback={<SupervisorContentSkeleton variant="project-detail" />} isLoading={isLoading} isError={isError} error={error} data={isLoading ? undefined : project}
        onRetry={onRetry} emptyTitle="Project tidak ditemukan">
        {(item) => (
          <div className="space-y-6">
            <div className="space-y-4">
              <ProjectIdentity project={item} />
              <ProjectInformation project={item} />
            </div>
            <ProjectDestinations projectId={item.id} drawingCount={drawingCount}
              commsCount={commsCount} canAccessComms={props.canAccessComms} />
            <AssignedAreas areas={areas} title={props.isSiteManager ? "Daftar Area Project" : "Area Tugas Saya"} />
          </div>
        )}
      </AsyncStateView>
    </div>
  );
}

function ProjectIdentity({ project }: { project: ProjectDetail }) {
  const statusTone = project.status === "BERJALAN"
    ? "bg-[var(--spv-status-success-bg)] text-[var(--spv-status-success-fg)]"
    : project.status === "SELESAI"
      ? "bg-[var(--spv-status-info-bg)] text-[var(--spv-status-info-fg)]"
      : "bg-[var(--spv-status-muted-bg)] text-[var(--spv-status-muted-fg)]";

  return (
    <header className="space-y-1.5 pt-1">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 break-words spv-text-title font-bold tracking-tight text-[var(--project-text-heading)]">
          {project.name}
        </h2>
        <span className={`inline-flex shrink-0 items-center gap-1.5 spv-radius-pill px-2.5 py-1 spv-text-label font-semibold ${statusTone}`}>
          <i className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
          <span className="whitespace-nowrap">{projectStatusLabel(project.status)}</span>
        </span>
      </div>
      {project.code && (
        <p className="spv-text-label font-medium text-[var(--project-text-secondary)]">Kode {project.code}</p>
      )}
    </header>
  );
}

function ProjectInformation({ project }: { project: ProjectDetail }) {
  const hasEnd = Boolean(project.endDate);
  const period = [project.startDate && formatIdDate(project.startDate), project.endDate && formatIdDate(project.endDate)]
    .filter(Boolean).join(" – ");
  const rows = [
    { icon: MapPin, label: "Lokasi", value: project.location },
    { icon: Users, label: "Klien", value: project.clientName },
    { icon: CalendarDays, label: hasEnd ? "Periode" : "Mulai", value: period },
  ].filter((row) => row.value);

  return (
    <section aria-label="Informasi project" className="spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] px-4 shadow-[var(--project-card-shadow)]">
      {rows.map(({ icon: Icon, label, value }, index) => (
        <div key={label} className={`grid grid-cols-[1.25rem_4.25rem_minmax(0,1fr)] items-center gap-3 py-3 ${index > 0 ? "border-t border-[var(--project-border)]" : ""}`}>
          <Icon className="size-[18px] text-[var(--project-action)]" strokeWidth={1.9} aria-hidden="true" />
          <span className="spv-text-label font-normal text-[var(--project-text-secondary)]">{label}</span>
          <span className="min-w-0 break-words spv-text-body leading-[22px] font-semibold text-[var(--project-text-heading)]">{value}</span>
        </div>
      ))}
    </section>
  );
}

function ProjectDestinations({ projectId, drawingCount, commsCount, canAccessComms }: {
  projectId: string; drawingCount: number | null; commsCount: number | null; canAccessComms: boolean;
}) {
  return (
    <section aria-label="Dokumen project" className="space-y-3">
      <h3 className="spv-text-heading font-semibold text-[var(--project-text-heading)]">Dokumen</h3>
      <div className={`grid gap-3 ${canAccessComms ? "grid-cols-2" : "grid-cols-1"}`}>
        <DestinationCard href={`/fields/supervisor/projects/${projectId}/drawings`} icon={FileImage} title="Gambar" count={drawingCount} />
        {canAccessComms && <DestinationCard href={`/fields/supervisor/projects/${projectId}/comms`} icon={MessageCircle} title="Comms" count={commsCount} />}
      </div>
    </section>
  );
}

function DestinationCard({ href, icon: Icon, title, count }: {
  href: string; icon: typeof FileImage; title: string; count: number | null;
}) {
  return (
    <Link href={href} className="flex min-w-0 flex-col justify-between gap-3 spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] p-3.5 shadow-[var(--project-card-shadow)] transition-colors hover:bg-[var(--spv-popover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--project-action)]">
      <div className="flex items-center justify-between gap-2">
        <span className="grid size-10 shrink-0 place-items-center spv-radius-control bg-[var(--spv-primary-soft)] text-[var(--project-action)]">
          <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <ChevronRight className="size-[18px] shrink-0 text-[var(--project-action)]" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <span className="block break-words spv-text-body leading-[22px] font-semibold text-[var(--project-text-heading)]">{title}</span>
        <span className="mt-0.5 block spv-text-label font-normal text-[var(--project-text-secondary)] tabular-nums">{count === null ? "— file" : `${count} file`}</span>
      </div>
    </Link>
  );
}

function AssignedAreas({ areas, title }: { areas?: ProjectAreaSummary[]; title: string }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h3 className="spv-text-heading font-semibold text-[var(--project-text-heading)]">{title}</h3>
      <div className="spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] px-4 shadow-[var(--project-card-shadow)]">
        {areas?.length ? (
          <div className="divide-y divide-[var(--project-border)]">
            {areas.map((area) => (
              <Link key={area.id} href="/fields/supervisor/reports" aria-label={area.name} className="flex min-h-14 items-center justify-between gap-3 py-3 hover:text-[var(--project-action)] focus-visible:outline-2 focus-visible:outline-[var(--project-action)]">
                <span className="min-w-0 flex-1">
                  <span className="block break-words spv-text-body leading-[22px] font-semibold text-[var(--project-text-heading)]">{area.name}</span>
                  <span aria-hidden="true" className="mt-0.5 block spv-text-label font-normal text-[var(--project-text-secondary)]">Buka laporan harian</span>
                </span>
                <ChevronRight className="size-[18px] shrink-0 text-[var(--project-action)]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : <p className="py-4 spv-text-label text-[var(--project-text-secondary)]">Belum ada area aktif yang tersedia.</p>}
      </div>
    </section>
  );
}
