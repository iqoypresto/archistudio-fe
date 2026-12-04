"use client";

import { History, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { formatIdDate } from "@/lib/utils/office-format";
import { getRoleLabel } from "@/lib/utils/role";
import type { AreaListItem } from "@/types/api/area.types";

interface AreaCardProps {
  area: AreaListItem;
  onEdit: (area: AreaListItem) => void;
  onAssignSupervisor: (area: AreaListItem) => void;
  onAssignSiteManager: (area: AreaListItem) => void;
  onViewHistory: (area: AreaListItem) => void;
  canEditArea: boolean;
  canViewHistory: boolean;
}

function resolveAreaStatus(area: AreaListItem): {
  tone: "danger" | "warning" | "success";
  label: string;
} {
  if (area.activeAssignment?.supervisor.isActive === false) {
    return { tone: "danger", label: "Pengawas Nonaktif" };
  }
  if (!area.activeAssignment) {
    return { tone: "warning", label: "Belum Ditugaskan" };
  }
  if (!area.activeSiteManagerAssignment) {
    return { tone: "warning", label: "SM Belum Di-plot" };
  }
  return { tone: "success", label: "Aktif" };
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
  const status = resolveAreaStatus(area);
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
          <StatusIndicator tone={status.tone} className="shrink-0 text-xs">
            {status.label}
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
          <p className="text-[11px] font-medium tracking-wider text-text-muted uppercase">
            Site Manager Area
          </p>
          {area.activeSiteManagerAssignment ? (
            <p className="mt-1 truncate text-[13px] font-medium text-text-primary">
              {area.activeSiteManagerAssignment.siteManager.name}
            </p>
          ) : (
            <p className="mt-1 text-xs text-status-warning-fg">Belum ditugaskan</p>
          )}
        </div>
      </div>

      {showFooter && (
        <div className="mt-4 flex flex-col gap-2 border-t border-border/70 pt-3 md:flex-row md:items-center md:justify-between">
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
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-10 flex-1 text-xs text-text-primary md:h-8"
                onClick={() => onAssignSiteManager(area)}
              >
                {area.activeSiteManagerAssignment ? "Ganti Site Manager" : "Tugaskan Site Manager"}
              </Button>
            </div>
          ) : (
            <span />
          )}

          <div className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-1.5">
            {canViewHistory && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 gap-1.5 text-xs text-text-secondary hover:text-text-primary md:hidden"
                  onClick={() => onViewHistory(area)}
                >
                  <History className="size-3.5" /> Riwayat
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title={`Riwayat penugasan ${area.name}`}
                  aria-label={`Riwayat penugasan ${area.name}`}
                  className="hidden h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2 md:inline-flex"
                  onClick={() => onViewHistory(area)}
                >
                  <History className="size-4" />
                </Button>
              </>
            )}
            {canEditArea && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 gap-1.5 text-xs text-text-secondary hover:text-text-primary md:hidden"
                  onClick={() => onEdit(area)}
                >
                  <Pencil className="size-3.5" /> Ubah
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title={`Ubah area ${area.name}`}
                  aria-label={`Ubah area ${area.name}`}
                  className="hidden h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2 md:inline-flex"
                  onClick={() => onEdit(area)}
                >
                  <Pencil className="size-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
