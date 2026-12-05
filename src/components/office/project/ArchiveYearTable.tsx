import Link from "next/link";
import { ArrowRight, Folder, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate } from "@/lib/utils/office-format";
import type { ArchivedProjectItem } from "@/types/api/project.types";

interface ArchiveYearTableProps {
  year: number;
  projects: ArchivedProjectItem[];
  isOwner: boolean;
  onRestore: (project: ArchivedProjectItem) => void;
}

function buildColumns(
  isOwner: boolean,
  onRestore: (project: ArchivedProjectItem) => void,
): DataColumn<ArchivedProjectItem>[] {
  return [
    {
      key: "project",
      header: "Proyek & Klien",
      cell: (project) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">
            <span className="text-text-muted">{project.code}</span> {project.name}
          </p>
          <p className="text-xs text-text-secondary">
            {project.clientName} · {project.location}
          </p>
        </div>
      ),
    },
    {
      key: "areas",
      header: "Area",
      cell: (project) => (
        <span className="text-[13px] font-medium text-text-primary">
          {project._count?.areas ?? 0} area
        </span>
      ),
    },
    {
      key: "type",
      header: "Jenis Arsip",
      cell: (project) => (
        <StatusIndicator tone={project.archiveType === "COMPLETED" ? "success" : "warning"}>
          {project.archiveType === "COMPLETED" ? "Selesai" : "Arsip Manual"}
        </StatusIndicator>
      ),
    },
    {
      key: "actionAt",
      header: "Tanggal Tindakan",
      cell: (project) => (
        <div className="space-y-0.5">
          <p className="text-[13px] text-text-primary">{formatIdDate(project.archivedActionAt)}</p>
          <p className="text-xs text-text-muted">
            {project.archiveType === "COMPLETED" ? "Diselesaikan" : "Diarsipkan manual"}
          </p>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (project) => (
        <div className="flex items-center justify-end gap-1.5">
          {isOwner && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              title={`Pulihkan proyek ${project.name}`}
              aria-label={`Pulihkan proyek ${project.name}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => onRestore(project)}
            >
              <RotateCcw className="size-4" />
            </Button>
          )}
          <Link
            href={`/office/projects/${project.id}`}
            title={`Buka detail proyek ${project.name}`}
            aria-label={`Buka detail proyek ${project.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-input p-0 text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ),
    },
  ];
}

export function ArchiveYearTable({ year, projects, isOwner, onRestore }: ArchiveYearTableProps) {
  return (
    <div>
      <div className="flex items-center justify-between bg-surface-input/60 px-4 py-2.5 sm:px-5">
        <h2 className="flex items-center gap-2 text-xs font-semibold text-text-primary">
          <Folder className="size-3.5 text-text-muted" />
          Folder Tahun {year}
        </h2>
        <span className="text-xs text-text-muted">{projects.length} proyek</span>
      </div>

      <ServerDataTable
        columns={buildColumns(isOwner, onRestore)}
        data={projects}
        getRowKey={(project) => project.id}
        bare
        renderMobileCard={(project) => (
          <div className="space-y-2.5 tabular-nums">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-text-primary">
                  <span className="text-text-muted">{project.code}</span> {project.name}
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {project.clientName} · {project.location}
                </p>
              </div>
              <StatusIndicator
                tone={project.archiveType === "COMPLETED" ? "success" : "warning"}
                className="shrink-0 text-xs"
              >
                {project.archiveType === "COMPLETED" ? "Selesai" : "Arsip Manual"}
              </StatusIndicator>
            </div>
            <div className="space-y-0.5 text-xs text-text-muted">
              <p>{project._count?.areas ?? 0} area</p>
              <p>
                {project.archiveType === "COMPLETED" ? "Diselesaikan" : "Diarsipkan manual"}{" "}
                {formatIdDate(project.archivedActionAt)}
              </p>
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              {isOwner && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-11 flex-1 gap-1.5 text-xs text-text-primary"
                  onClick={() => onRestore(project)}
                >
                  <RotateCcw className="size-3.5" /> Pulihkan
                </Button>
              )}
              <Link
                href={`/office/projects/${project.id}`}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-input px-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-active"
              >
                Detail
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        )}
      />
    </div>
  );
}
