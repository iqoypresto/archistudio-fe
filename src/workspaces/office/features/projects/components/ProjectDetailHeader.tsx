"use client";

import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { cn } from "@/shared/lib/cn";
import { formatIdDate, formatShortTimezone } from "@/shared/lib/formatters";
import type { ProjectDetail, ProjectStatus } from "@/workspaces/office/features/projects/types/project.types";

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

interface ProjectDetailHeaderProps {
  project?: ProjectDetail;
  canEditProject: boolean;
  canViewDocuments?: boolean;
  isSupervisorReadOnly: boolean;
  isProjectReadOnly: boolean;
  onEditProject: () => void;
}

function resolveStatus(status: ProjectStatus): { tone: "success" | "info" | "muted"; label: string } {
  if (status === "BERJALAN") return { tone: "success", label: "Berjalan" };
  if (status === "SELESAI") return { tone: "info", label: "Selesai" };
  return { tone: "muted", label: "Persiapan" };
}

const quickLinkClass =
  "inline-flex min-h-11 items-center gap-1 rounded-lg border border-border bg-surface-input px-3 text-xs text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary sm:min-h-0 sm:border-0 sm:bg-transparent sm:px-0 sm:underline-offset-4 sm:hover:bg-transparent sm:hover:underline";

export function ProjectDetailHeader({
  project,
  canEditProject,
  canViewDocuments = false,
  isSupervisorReadOnly,
  isProjectReadOnly,
  onEditProject,
}: ProjectDetailHeaderProps) {
  const statusInfo = project ? resolveStatus(project.status) : null;
  const holidays = project?.routineHolidays?.map((d) => DAY_NAMES[d] ?? d).join(", ") || "-";

  return (
    <div className="space-y-4 tabular-nums">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Link
          href="/office/projects"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-11 w-fit gap-1.5 border-border bg-surface px-3 text-xs text-text-secondary hover:bg-surface-active hover:text-text-primary sm:h-9",
          )}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Kembali ke Semua Project
        </Link>

        {canEditProject && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEditProject}
            className="h-11 w-fit px-3 text-xs sm:h-9"
          >
            Edit Project
          </Button>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-muted">
          <span className="font-medium text-text-secondary">{project?.code ?? "..."}</span>
          {statusInfo && (
            <>
              <span>·</span>
              <StatusIndicator tone={statusInfo.tone} className="text-xs">{statusInfo.label}</StatusIndicator>
            </>
          )}
        </div>
        <h1 className="font-heading text-xl font-semibold tracking-tight text-text-primary sm:text-[22px]">
          {project?.name ?? "Memuat Project..."}
        </h1>
      </div>

      {project && (
        <>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
            <div className="bg-surface p-3.5 sm:p-4">
              <p className="text-xs font-medium text-text-muted">Klien &amp; Lokasi</p>
              <p className="mt-1 text-[13px] font-medium text-text-primary">{project.clientName}</p>
              <p className="mt-0.5 text-xs text-text-secondary">{project.location}</p>
            </div>
            <div className="bg-surface p-3.5 sm:p-4">
              <p className="text-xs font-medium text-text-muted">Jadwal Pelaksanaan</p>
              <p className="mt-1 text-[13px] font-medium text-text-primary">{formatIdDate(project.startDate)}</p>
              <p className="mt-0.5 text-xs text-text-secondary">
                Target: {project.endDate ? formatIdDate(project.endDate) : "Fleksibel"}
              </p>
            </div>
            <div className="bg-surface p-3.5 sm:p-4">
              <p className="text-xs font-medium text-text-muted">Zona &amp; Libur</p>
              <p className="mt-1 text-[13px] font-medium text-text-primary">
                {formatShortTimezone(project.timezone)} ({project.timezone})
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">Libur: {holidays}</p>
            </div>
          </div>

          {project._count && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-text-secondary sm:gap-x-5 sm:gap-y-2 sm:px-4 sm:py-2.5">
              <span className="inline-flex min-h-10 items-center px-1 sm:min-h-0 sm:px-0">
                Area: <strong className="ml-1 font-semibold text-text-primary">{project._count.areas}</strong>
              </span>
              {project._count.drawings !== undefined && (
                <Link href={`/office/projects/${project.id}/drawings`} className={quickLinkClass}>
                  Drawing aktif: <strong className="font-semibold text-text-primary">{project._count.drawings}</strong>
                </Link>
              )}
              {project._count.commsEntries !== undefined && (
                <Link href={`/office/projects/${project.id}/comms/in`} className={quickLinkClass}>
                  Catatan Comms: <strong className="font-semibold text-text-primary">{project._count.commsEntries}</strong>
                </Link>
              )}
              {project._count.documents !== undefined && canViewDocuments && (
                <Link href={`/office/projects/${project.id}/document-out`} className={quickLinkClass}>
                  Document Out: <strong className="font-semibold text-text-primary">{project._count.documents}</strong>
                </Link>
              )}
            </div>
          )}
        </>
      )}

      {(isSupervisorReadOnly || isProjectReadOnly) && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-text-secondary"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
          <span>
            {isSupervisorReadOnly
              ? "Mode baca saja: hanya area yang sedang ditugaskan kepada Anda pada proyek ini yang ditampilkan."
              : "Proyek ini berstatus Selesai sehingga area, dokumen, dan laporan bersifat baca saja. Owner dapat mengubah statusnya kembali melalui Edit Project."}
          </span>
        </div>
      )}
    </div>
  );
}
