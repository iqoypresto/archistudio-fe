"use client";

import { useMemo } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { useArchivedProjectsQuery, useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import type { SiteManagerReportType } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";

const TYPE_LABELS: Record<"ALL" | SiteManagerReportType, string> = {
  ALL: "Semua Tipe",
  WEEKLY: "Rutin Mingguan",
  URGENT: "Mendesak",
};

interface ProjectOption {
  id: string;
  code: string;
  name: string;
  archived: boolean;
}

export function OfficeSiteManagerReportFilters({
  projectId,
  type,
  onProjectChange,
  onTypeChange,
  onReset,
}: {
  projectId?: string;
  type?: SiteManagerReportType;
  onProjectChange: (nextProjectId?: string) => void;
  onTypeChange: (nextType?: SiteManagerReportType) => void;
  onReset: () => void;
}) {
  const activeQuery = useProjectsQuery({ page: 1, pageSize: 100 }, { staleTime: 2 * 60_000 });
  const archivedQuery = useArchivedProjectsQuery(undefined, { enabled: true });

  const projectOptions = useMemo<ProjectOption[]>(() => {
    const map = new Map<string, ProjectOption>();
    for (const item of activeQuery.data?.data ?? []) {
      map.set(item.id, { id: item.id, code: item.code, name: item.name, archived: false });
    }
    for (const group of archivedQuery.data?.groups ?? []) {
      for (const item of group.projects) {
        if (!map.has(item.id)) {
          map.set(item.id, { id: item.id, code: item.code, name: item.name, archived: true });
        }
      }
    }
    return Array.from(map.values());
  }, [activeQuery.data, archivedQuery.data]);

  const selectedProject = projectOptions.find((item) => item.id === projectId);
  const typeValue = type ?? "ALL";
  const hasFilters = Boolean(projectId || type);

  return (
    <div className="flex flex-col gap-2.5 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
      <div className="w-full sm:w-64">
        <Select
          value={projectId ?? "ALL"}
          onValueChange={(value: string | null) =>
            onProjectChange(!value || value === "ALL" ? undefined : value)
          }
        >
          <SelectTrigger aria-label="Filter proyek" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
            <SelectValue placeholder="Semua Proyek">
              {selectedProject
                ? `${selectedProject.code} · ${selectedProject.name}`
                : "Semua Proyek"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectItem value="ALL">Semua Proyek</SelectItem>
            {projectOptions.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.code} · {item.name}{item.archived ? " (Arsip)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="w-full sm:w-48">
        <Select
          value={typeValue}
          onValueChange={(value: string | null) =>
            onTypeChange(
              !value || value === "ALL" ? undefined : (value as SiteManagerReportType),
            )
          }
        >
          <SelectTrigger aria-label="Filter tipe laporan Site Manager" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
            <SelectValue placeholder="Semua Tipe">{TYPE_LABELS[typeValue]}</SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectItem value="ALL">Semua Tipe</SelectItem>
            <SelectItem value="WEEKLY">Rutin Mingguan</SelectItem>
            <SelectItem value="URGENT">Mendesak</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={!hasFilters}
        onClick={onReset}
        className="h-11 w-full gap-1.5 px-3 text-xs text-text-secondary sm:h-9 sm:w-auto"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset Filter
      </Button>
    </div>
  );
}
