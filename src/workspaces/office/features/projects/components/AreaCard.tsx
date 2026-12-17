"use client";

import { History, Pencil } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { formatIdDate } from "@/shared/lib/formatters";
import { getRoleLabel } from "@/core/auth/role";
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
  const isSupervisorInactive = active?.supervisor.isActive === false;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface-input/40 p-4 tabular-nums transition-colors hover:border-white/15">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-text-muted">{area.code}</p>
            <h3 className="mt-0.5 truncate text-sm font-semibold text-text-primary">
              {area.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <StatusIndicator
              tone={!active ? "warning" : isSupervisorInactive ? "danger" : "success"}
              className="shrink-0 text-xs"
            >
              {!active ? "Belum ditugaskan" : isSupervisorInactive ? "Pengawas nonaktif" : "Aktif"}
            </StatusIndicator>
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
        </div>

        <div className="border-t border-border/70 pt-3">
          <p className="text-xs font-medium text-text-muted">Pengawas aktif</p>
          {active ? (
            <div className="mt-1 space-y-0.5">
              <p className="truncate text-[13px] font-medium text-text-primary">
                {active.supervisor.name}{" "}
                <span className="font-normal text-text-muted">@{active.supervisor.username}</span>
              </p>
              <p className="truncate text-xs text-text-secondary">
                {active.supervisor.role
                  ? `${getRoleLabel(active.supervisor.role)} · ${active.supervisor.jobTitle}`
                  : active.supervisor.jobTitle}{" "}
                · Sejak {formatIdDate(active.startDate)}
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

        <div className="border-t border-border/70 pt-3">
          <p className="text-xs font-medium text-text-muted">Site Manager area</p>
          {area.activeSiteManagerAssignment ? (
            <p className="mt-1 truncate text-[13px] font-medium text-text-primary">
              {area.activeSiteManagerAssignment.siteManager.name}
            </p>
          ) : (
            <p className="mt-1 text-xs text-status-warning-fg">Belum ditugaskan</p>
          )}
        </div>
      </div>

      {canEditArea && (
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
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
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-11 w-full whitespace-nowrap px-2.5 text-xs text-text-primary md:h-8"
            aria-label={
              area.activeSiteManagerAssignment
                ? `Ganti Site Manager area ${area.name}`
                : `Tugaskan Site Manager area ${area.name}`
            }
            onClick={() => onAssignSiteManager(area)}
          >
            {area.activeSiteManagerAssignment ? "Ganti SM" : "Tugaskan SM"}
          </Button>
        </div>
      )}
    </div>
  );
}
