"use client";

import { Button } from "@/shared/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/shared/components/ui/ServerDataTable";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import { getRoleLabel } from "@/core/auth/role";
import type { PaginationMeta } from "@/core/types/api.types";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { MemberMobileCard } from "./MemberMobileCard";

interface MemberTableProps {
  users: UserListItem[];
  actorId?: string;
  canManageMembers: boolean;
  canManagePrivilegedMembers: boolean;
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isUpdating?: boolean;
  onEdit: (user: UserListItem) => void;
  onResetPassword: (user: UserListItem) => void;
  onToggleStatus: (user: UserListItem) => void;
}

export function MemberTable({
  users,
  actorId,
  canManageMembers,
  canManagePrivilegedMembers,
  meta,
  onPageChange,
  onPageSizeChange,
  isUpdating = false,
  onEdit,
  onResetPassword,
  onToggleStatus,
}: MemberTableProps) {
  const columns: DataColumn<UserListItem>[] = [
    {
      key: "name",
      header: "Anggota",
      cell: (row) => {
        const isSelf = row.id === actorId;
        return (
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium text-text-primary">
              {row.name}
              {isSelf && <span className="ml-1.5 text-xs font-normal text-text-muted">(Anda)</span>}
            </p>
            <p className="text-xs text-text-muted">@{row.username}</p>
          </div>
        );
      },
    },
    {
      key: "role",
      header: "Peran & Jabatan",
      cell: (row) => {
        const workloadParts: string[] = [];
        if (row.managedProjectCount) workloadParts.push(`${row.managedProjectCount} proyek`);
        if (row.activeAreaCount) workloadParts.push(`${row.activeAreaCount} area aktif`);
        return (
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium text-text-primary">{getRoleLabel(row.role)}</p>
            <p className="text-xs text-text-muted">
              {row.jobTitle || "-"}
              {workloadParts.length > 0 ? ` · ${workloadParts.join(" · ")}` : ""}
            </p>
          </div>
        );
      },
    },
    {
      key: "phone",
      header: "Nomor HP",
      cell: (row) => <span className="text-[13px] text-text-secondary">{row.phone || "-"}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <StatusIndicator tone={row.isActive ? "success" : "muted"}>
          {row.isActive ? "Aktif" : "Nonaktif"}
        </StatusIndicator>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => {
        const isSelf = row.id === actorId;
        const isProtectedFromAdmin = !canManageMembers || (!canManagePrivilegedMembers && row.role !== "SUPERVISOR");

        if (isProtectedFromAdmin) {
          return <span className="text-xs text-text-muted">Dikelola Owner</span>;
        }

        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Ubah ${row.name}`}
              className="h-8 px-2.5 text-xs text-text-secondary hover:text-text-primary"
              onClick={() => onEdit(row)}
            >
              Ubah
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Reset sandi ${row.name}`}
              className="h-8 px-2.5 text-xs text-text-secondary hover:text-text-primary"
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
                className="h-8 px-2.5 text-xs"
                onClick={() => onToggleStatus(row)}
              >
                {row.isActive ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <ServerDataTable
      columns={columns}
      data={users}
      getRowKey={(row) => row.id}
      getRowClassName={(row) => (!row.isActive ? "bg-canvas/40" : undefined)}
      renderMobileCard={(row) => (
        <MemberMobileCard
          row={row}
          isSelf={row.id === actorId}
          isProtectedFromAdmin={!canManageMembers || (!canManagePrivilegedMembers && row.role !== "SUPERVISOR")}
          onEdit={onEdit}
          onResetPassword={onResetPassword}
          onToggleStatus={onToggleStatus}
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
