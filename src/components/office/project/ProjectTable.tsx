"use client";

import Link from "next/link";
import { Archive, ArrowRight, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate, formatShortTimezone } from "@/lib/utils/office-format";
import type { PaginationMeta } from "@/types/api";
import type { ProjectListItem, ProjectStatus } from "@/types/api/project.types";
import { ProjectMobileCard } from "./ProjectMobileCard";

interface ProjectTableProps {
  projects: ProjectListItem[];
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isUpdating?: boolean;
  onEdit: (project: ProjectListItem) => void;
  onArchive: (project: ProjectListItem) => void;
  canManage: boolean;
  canArchive: boolean;
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function resolveStatusInfo(status: ProjectStatus): { tone: "success" | "muted"; label: string } {
  if (status === "BERJALAN") return { tone: "success", label: "Berjalan" };
  if (status === "SELESAI") return { tone: "success", label: "Selesai" };
  return { tone: "muted", label: "Persiapan" };
}

export function ProjectTable({
  projects,
  meta,
  onPageChange,
  onPageSizeChange,
  isUpdating = false,
  onEdit,
  onArchive,
  canManage,
  canArchive,
}: ProjectTableProps) {
  const columns: DataColumn<ProjectListItem>[] = [
    {
      key: "project",
      header: "Proyek & Klien",
      cell: (row) => (
        <div className="space-y-0.5">
          <Link
            href={`/office/projects/${row.id}`}
            className="inline-block rounded text-[13px] font-medium text-text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-mono text-xs text-text-muted">{row.code}</span> {row.name}
          </Link>
          <p className="text-xs text-text-secondary">
            {row.clientName} · {row.location}
          </p>
        </div>
      ),
    },
    {
      key: "team",
      header: "Area",
      cell: (row) => (
        <span className="text-[13px] font-medium text-text-primary">
          {row._count?.areas ?? 0} area
        </span>
      ),
    },
    {
      key: "schedule",
      header: "Jadwal & Zona",
      cell: (row) => {
        const holidays = row.routineHolidays?.map((d) => DAY_NAMES[d] ?? d).join(", ") || "-";
        return (
          <div className="space-y-0.5">
            <p className="text-[13px] text-text-primary">
              {formatIdDate(row.startDate)} - {row.endDate ? formatIdDate(row.endDate) : "Fleksibel"}
            </p>
            <p className="text-xs text-text-muted">
              {formatShortTimezone(row.timezone)} · Libur: {holidays}
            </p>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const info = resolveStatusInfo(row.status);
        return <StatusIndicator tone={info.tone}>{info.label}</StatusIndicator>;
      },
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {canManage && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              title={`Ubah proyek ${row.name}`}
              aria-label={`Ubah proyek ${row.name}`}
              className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2"
              onClick={() => onEdit(row)}
            >
              <Pencil className="size-4" />
            </Button>
          )}
          {canArchive && (
            <Button
              type="button"
              variant="destructive"
              size="icon"
              title={`Arsipkan proyek ${row.name}`}
              aria-label={`Arsipkan proyek ${row.name}`}
              className="h-8 w-8 p-0 focus-visible:ring-2"
              onClick={() => onArchive(row)}
            >
              <Archive className="size-4" />
            </Button>
          )}
          <Link
            href={`/office/projects/${row.id}`}
            title={`Buka detail proyek ${row.name}`}
            aria-label={`Buka detail proyek ${row.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-input p-0 text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <ServerDataTable
      columns={columns}
      data={projects}
      getRowKey={(row) => row.id}
      renderMobileCard={(row) => (
        <ProjectMobileCard
          row={row}
          canManage={canManage}
          canArchive={canArchive}
          onEdit={onEdit}
          onArchive={onArchive}
        />
      )}
      meta={meta}
      bare
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      isUpdating={isUpdating}
    />
  );
}
