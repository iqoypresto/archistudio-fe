import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SupervisorPagination } from "@/workspaces/fields/supervisor/components/SupervisorPagination";
import { SupervisorContentSkeleton } from "../../../components/SupervisorContentSkeleton";
import type { PaginationMeta } from "@/core/types/api.types";
import type { ProjectListItem, ProjectStatus } from "@/workspaces/fields/supervisor/features/projects/types/project.types";
import { projectStatusLabel } from "@/workspaces/fields/supervisor/features/projects/utils/project-status";
import { SupervisorProjectEmptyIllustration } from "./SupervisorProjectEmptyIllustration";

function getStatusClass(status: ProjectStatus): string {
  if (status === "PERSIAPAN") return "bg-[var(--project-status-preparation-bg)] text-[var(--project-status-preparation-fg)]";
  if (status === "BERJALAN") return "bg-[var(--project-status-running-bg)] text-[var(--project-status-running-fg)]";
  return "bg-[var(--project-status-complete-bg)] text-[var(--project-status-complete-fg)]";
}

function formatStartDate(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return `Mulai ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date)}`;
}

function ProjectStatusPill({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 spv-radius-pill px-2.5 py-1 spv-text-label font-semibold ${getStatusClass(status)}`}>
      <i className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
      <span className="whitespace-nowrap">{projectStatusLabel(status)}</span>
    </span>
  );
}

function ProjectMetaLine({ project }: { project: ProjectListItem }) {
  const parts = [
    formatStartDate(project.startDate),
    typeof project._count?.areas === "number" ? `${project._count.areas} area` : null,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return <p className="mt-1 spv-text-label font-normal text-[var(--project-text-secondary)] tabular-nums">{parts.join(" · ")}</p>;
}

function ProjectDetails({ project }: { project: ProjectListItem }) {
  return (
    <>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="min-w-0 break-words spv-text-heading font-bold text-[var(--project-text-heading)]">{project.name}</h2>
          <ProjectMetaLine project={project} />
        </div>
        <ProjectStatusPill status={project.status} />
      </div>
      <dl className="mt-3.5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] border-t border-[var(--project-border)] pt-3.5">
        <div className="grid min-w-0 content-start gap-0.5 pr-3.5">
          <dt className="spv-text-label font-normal text-[var(--project-text-secondary)]">Lokasi</dt>
          <dd className="min-w-0 break-words spv-text-body leading-[22px] font-semibold text-[var(--project-text-heading)]">{project.location}</dd>
        </div>
        <div className="grid min-w-0 content-start gap-0.5 border-l border-[var(--project-border)] pl-3.5">
          <dt className="spv-text-label font-normal text-[var(--project-text-secondary)]">Klien</dt>
          <dd className="min-w-0 break-words spv-text-body leading-[22px] font-semibold text-[var(--project-text-heading)]">{project.clientName}</dd>
        </div>
      </dl>
    </>
  );
}

function ProjectCardFooter({ project }: { project: ProjectListItem }) {
  return (
    <Link href={`/fields/supervisor/projects/${project.id}`} className="inline-flex spv-touch w-full min-w-0 items-center justify-center gap-2 spv-radius-control bg-[var(--project-action)] px-3 text-center spv-text-body font-semibold text-white transition-colors hover:bg-[var(--project-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--project-action-hover)]">
      <span>Masuk ke Project</span>
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

function ProjectCard({ project }: { project: ProjectListItem }) {
  return (
    <article className="spv-radius-card border border-[var(--project-border)] bg-[var(--project-surface)] p-4 shadow-[var(--project-card-shadow)]">
      <ProjectDetails project={project} />
      <div className="mt-4">
        <ProjectCardFooter project={project} />
      </div>
    </article>
  );
}

function ProjectEmptyState() {
  return (
    <div className="flex min-h-[calc(100svh-19rem)] flex-col items-center justify-center pb-16 text-center">
      <SupervisorProjectEmptyIllustration />
      <h2 className="mt-2 max-w-[19rem] break-words spv-text-title font-bold text-[var(--project-text-empty)]">
        Belum ada project yang ditugaskan kepadamu.
      </h2>
    </div>
  );
}

export function SupervisorProjectList({ projects, meta, onPageChange, isPageChanging = false }: {
  projects: ProjectListItem[];
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  isPageChanging?: boolean;
}) {
  if (projects.length === 0) return <ProjectEmptyState />;

  return (
    <div className="space-y-4 pb-8" aria-busy={isPageChanging || undefined}>
      {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
      {meta.totalPages > 1 && <SupervisorPagination meta={meta} onPageChange={onPageChange} isUpdating={isPageChanging} />}
    </div>
  );
}

export function SupervisorProjectListSkeleton() {
  return <SupervisorContentSkeleton variant="project" />;
}
