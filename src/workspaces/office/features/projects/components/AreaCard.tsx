"use client";

import { History, Pencil } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { formatIdDate } from "@/shared/lib/formatters";
import type { AreaListItem } from "@/workspaces/office/features/projects/types/area.types";

interface AreaCardProps {
  area: AreaListItem;
  onEdit: (area: AreaListItem) => void;
  onAssignSupervisor: (area: AreaListItem) => void;
  onAssignSiteManager: (area: AreaListItem) => void;
  onViewHistory: (area: AreaListItem) => void;
  canEditArea: boolean;
  canViewHistory: boolean;
}

export function AreaCard({
  area,
  onEdit,
  onAssignSupervisor,
  onAssignSiteManager,
  onViewHistory,
  canEditArea,
  canViewHistory,
}: AreaCardProps) {
  const active = area.activeAssignment;
  const activeSiteManager = area.activeSiteManagerAssignment;
  const isSupervisorInactive = active?.supervisor.isActive === false;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-input/40 p-4 tabular-nums transition-colors hover:border-white/15">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-text-muted">{area.code}</p>
            <h3 className="mt-0.5 truncate text-sm font-semibold text-text-primary">
              {area.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusIndicator
              tone={!active ? "warning" : isSupervisorInactive ? "danger" : "success"}
              className="shrink-0 text-xs"
            >
              {!active ? "Belum ditugaskan" : isSupervisorInactive ? "Pengawas nonaktif" : "Aktif"}
            </StatusIndicator>
            {(canViewHistory || canEditArea) && (
              <div className="flex items-center gap-1">
                {canViewHistory && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 text-text-secondary hover:text-text-primary md:size-8"
                    title="Riwayat Penugasan"
                    aria-label={`Riwayat penugasan area ${area.name}`}
                    onClick={() => onViewHistory(area)}
                  >
                    <History className="size-4" aria-hidden="true" />
                  </Button>
                )}
                {canEditArea && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11 text-text-secondary hover:text-text-primary md:size-8"
                    title="Edit Area"
                    aria-label={`Edit area ${area.name}`}
                    onClick={() => onEdit(area)}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3.5 border-t border-border/70 pt-3">
          <div>
            <p className="text-xs font-medium text-text-muted">Site Manager</p>
            {activeSiteManager ? (
              <div className="mt-1 space-y-0.5">
                <p className="truncate text-[13px] font-medium text-text-primary">
                  {activeSiteManager.siteManager.name}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  Sejak {formatIdDate(activeSiteManager.startDate)}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-status-warning-fg">
                Belum ada Site Manager yang ditugaskan.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-text-muted">Supervisor</p>
            {active ? (
              <div className="mt-1 space-y-0.5">
                <p className="truncate text-[13px] font-medium text-text-primary">
                  {active.supervisor.name}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  Sejak {formatIdDate(active.startDate)}
                </p>
                {isSupervisorInactive && (
                  <p className="pt-0.5 text-[11px] font-medium text-status-danger-fg">
                    Akun pengawas sedang nonaktif — segera ganti pengawas area ini.
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-status-warning-fg">
                Belum ada supervisor aktif yang ditugaskan.
              </p>
            )}
          </div>
        </div>
      </div>

      {canEditArea && (
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-11 w-full whitespace-nowrap px-2.5 text-xs text-text-primary md:h-8"
            aria-label={
              activeSiteManager
                ? `Ganti Site Manager area ${area.name}`
                : `Tugaskan Site Manager area ${area.name}`
            }
            onClick={() => onAssignSiteManager(area)}
          >
            {activeSiteManager ? "Ganti SM" : "Tugaskan SM"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-11 w-full whitespace-nowrap px-2.5 text-xs text-text-primary md:h-8"
            aria-label={active ? `Ganti Supervisor area ${area.name}` : `Tugaskan Supervisor area ${area.name}`}
            onClick={() => onAssignSupervisor(area)}
          >
            {active ? "Ganti SPV" : "Tugaskan SPV"}
          </Button>
        </div>
      )}
    </div>
  );
}
