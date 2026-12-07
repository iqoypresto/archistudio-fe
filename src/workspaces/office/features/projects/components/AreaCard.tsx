"use client";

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
  const showFooter = canEditArea || canViewHistory;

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
          <StatusIndicator
            tone={!active ? "warning" : isSupervisorInactive ? "danger" : "success"}
            className="shrink-0 text-xs"
          >
            {!active ? "Belum ditugaskan" : isSupervisorInactive ? "Pengawas nonaktif" : "Aktif"}
          </StatusIndicator>
        </div>

        <div className="border-t border-border/70 pt-3">
          <p className="text-[11px] font-medium tracking-wider text-text-muted uppercase">
            Pengawas Aktif
          </p>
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
          <p className="text-[11px] font-medium tracking-wider text-text-muted uppercase">Site Manager Area</p>
          {area.activeSiteManagerAssignment ? <p className="mt-1 truncate text-[13px] font-medium text-text-primary">{area.activeSiteManagerAssignment.siteManager.name}</p> : <p className="mt-1 text-xs text-status-warning-fg">Belum ditugaskan</p>}
        </div>
      </div>

      {showFooter && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          {canEditArea ? (
            <div className="flex flex-1 flex-col gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-10 flex-1 text-xs text-text-primary md:h-8"
              onClick={() => onAssignSupervisor(area)}
            >
              {active ? "Ganti Pengawas" : "Tugaskan Pengawas"}
            </Button>
            <Button type="button" size="sm" variant="outline" className="h-10 flex-1 text-xs text-text-primary md:h-8" onClick={() => onAssignSiteManager(area)}>
              {area.activeSiteManagerAssignment ? "Ganti Site Manager" : "Tugaskan Site Manager"}
            </Button>
            </div>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1">
            {canViewHistory && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-10 px-3 text-xs text-text-secondary hover:text-text-primary md:h-8 md:px-2"
                onClick={() => onViewHistory(area)}
              >
                Riwayat
              </Button>
            )}
            {canEditArea && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-10 px-3 text-xs text-text-secondary hover:text-text-primary md:h-8 md:px-2"
                onClick={() => onEdit(area)}
              >
                Ubah
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
