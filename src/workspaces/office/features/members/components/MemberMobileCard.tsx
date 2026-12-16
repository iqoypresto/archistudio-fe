"use client";

import { Button } from "@/shared/components/ui/button";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { getRoleLabel } from "@/core/auth/role";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";

interface MemberMobileCardProps {
  row: UserListItem;
  isSelf: boolean;
  isProtectedFromAdmin: boolean;
  onEdit: (user: UserListItem) => void;
  onResetPassword: (user: UserListItem) => void;
  onToggleStatus: (user: UserListItem) => void;
}

export function MemberMobileCard({
  row,
  isSelf,
  isProtectedFromAdmin,
  onEdit,
  onResetPassword,
  onToggleStatus,
}: MemberMobileCardProps) {
  const workloadParts: string[] = [];
  if (row.managedProjectCount) workloadParts.push(`${row.managedProjectCount} proyek`);
  if (row.activeAreaCount) workloadParts.push(`${row.activeAreaCount} area aktif`);

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-text-primary">
            {row.name}
            {isSelf && <span className="ml-1.5 text-xs font-normal text-text-muted">(Anda)</span>}
          </p>
          <p className="mt-0.5 text-xs text-text-muted">@{row.username} · {row.phone || "Tanpa HP"}</p>
        </div>
        <StatusIndicator tone={row.isActive ? "success" : "muted"} className="shrink-0 text-xs">
          {row.isActive ? "Aktif" : "Nonaktif"}
        </StatusIndicator>
      </div>

      <p className="text-xs text-text-secondary">
        <strong className="font-medium text-text-primary">{getRoleLabel(row.role)}</strong>
        {row.jobTitle ? ` · ${row.jobTitle}` : ""}
        {workloadParts.length > 0 ? ` · ${workloadParts.join(" · ")}` : ""}
      </p>

      {isProtectedFromAdmin ? (
        <p className="text-xs text-text-muted">Dikelola Owner</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Ubah ${row.name}`}
            className="h-11 text-xs"
            onClick={() => onEdit(row)}
          >
            Ubah
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Reset sandi ${row.name}`}
            className="h-11 text-xs"
            onClick={() => onResetPassword(row)}
          >
            Reset Sandi
          </Button>
          {!isSelf && (
            <Button
              type="button"
              variant={row.isActive ? "destructive" : "outline"}
              size="sm"
              aria-label={row.isActive ? `Nonaktifkan ${row.name}` : `Aktifkan ${row.name}`}
              className="col-span-2 h-11 text-xs"
              onClick={() => onToggleStatus(row)}
            >
              {row.isActive ? "Nonaktifkan Akun" : "Aktifkan Akun"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
