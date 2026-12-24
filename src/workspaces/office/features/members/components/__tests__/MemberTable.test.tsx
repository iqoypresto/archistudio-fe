// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { MemberTable } from "../MemberTable";

vi.mock("@/shared/components/ui/ServerDataTable", () => ({
  ServerDataTable: ({ columns, data, getRowKey, renderMobileCard, meta, onPageChange, onPageSizeChange, isUpdating }: {
    columns: Array<{ key: string; header: string; cell: (row: UserListItem) => ReactNode }>;
    data: UserListItem[];
    getRowKey: (row: UserListItem) => string;
    renderMobileCard: (row: UserListItem) => ReactNode;
    meta?: { page: number };
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    isUpdating?: boolean;
  }) => (
    <div aria-busy={isUpdating || undefined}>
      <div aria-label="Mobile member cards">{data.map((row) => <div key={`mobile-${getRowKey(row)}`}>{renderMobileCard(row)}</div>)}</div>
      <table>
        <thead><tr>{columns.map((column) => <th key={column.key}>{column.header}</th>)}</tr></thead>
        <tbody>{data.map((row) => <tr key={getRowKey(row)}>{columns.map((column) => <td key={column.key}>{column.cell(row)}</td>)}</tr>)}</tbody>
      </table>
      <button type="button" onClick={() => onPageChange((meta?.page ?? 1) + 1)}>Halaman berikutnya</button>
      <button type="button" onClick={() => onPageSizeChange?.(25)}>25 anggota per halaman</button>
    </div>
  ),
}));

const members: UserListItem[] = [
  {
    id: "self", name: "Ayu", username: "ayu", phone: "081200000001", role: "SUPERVISOR", jobTitle: "Pengawas",
    isActive: true, activeAreaCount: 2, managedProjectCount: 1, createdAt: "2026-12-01", updatedAt: "2026-12-01",
  },
  {
    id: "admin", name: "Bima", username: "bima", phone: "081200000002", role: "ADMIN", jobTitle: "Administrator",
    isActive: true, createdAt: "2026-12-01", updatedAt: "2026-12-01",
  },
  {
    id: "active-supervisor", name: "Citra", username: "citra", phone: "081200000003", role: "SUPERVISOR", jobTitle: "Supervisor Lapangan",
    isActive: true, activeAreaCount: 4, managedProjectCount: 3, createdAt: "2026-12-01", updatedAt: "2026-12-01",
  },
  {
    id: "inactive-supervisor", name: "Deni", username: "deni", phone: "081200000004", role: "SUPERVISOR", jobTitle: "",
    isActive: false, createdAt: "2026-12-01", updatedAt: "2026-12-01",
  },
];

describe("MemberTable", () => {
  it("shows workload and status labels while protecting privileged rows from admin actions", () => {
    render(
      <MemberTable
        users={members}
        actorId="self"
        canManageMembers
        canManagePrivilegedMembers={false}
        onPageChange={vi.fn()}
        onEdit={vi.fn()}
        onResetPassword={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    );

    expect(screen.getAllByText("Ayu").length).toBeGreaterThan(0);
    expect(screen.getAllByText("(Anda)")).toHaveLength(2);
    expect(screen.getAllByText(/3 proyek · 4 area aktif/)).toHaveLength(2);
    expect(screen.getAllByText("Aktif")).toHaveLength(6);
    expect(screen.getAllByText("Nonaktif")).toHaveLength(2);
    expect(screen.getAllByText("Dikelola Owner")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Ubah Bima" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset sandi Bima" })).not.toBeInTheDocument();
  });

  it("forwards edit, reset, deactivate and reactivate actions, but omits status toggle for self", () => {
    const onEdit = vi.fn();
    const onResetPassword = vi.fn();
    const onToggleStatus = vi.fn();
    render(
      <MemberTable
        users={members}
        actorId="self"
        canManageMembers
        canManagePrivilegedMembers={false}
        onPageChange={vi.fn()}
        onEdit={onEdit}
        onResetPassword={onResetPassword}
        onToggleStatus={onToggleStatus}
      />,
    );

    expect(screen.getAllByRole("button", { name: "Ubah Ayu" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Reset sandi Ayu" })).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Nonaktifkan Ayu" })).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Ubah Ayu" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Reset sandi Ayu" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Nonaktifkan Citra" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Aktifkan Deni" })[0]);

    expect(onEdit).toHaveBeenCalledWith(members[0]);
    expect(onResetPassword).toHaveBeenCalledWith(members[0]);
    expect(onToggleStatus).toHaveBeenNthCalledWith(1, members[2]);
    expect(onToggleStatus).toHaveBeenNthCalledWith(2, members[3]);
  });

  it("forwards page and page-size changes and marks the table as updating", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    render(
      <MemberTable
        users={members}
        canManageMembers
        canManagePrivilegedMembers
        meta={{ page: 2, pageSize: 10, totalItems: 40, totalPages: 4, hasNextPage: true, hasPreviousPage: true }}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        isUpdating
        onEdit={vi.fn()}
        onResetPassword={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    );

    expect(screen.getByRole("table").parentElement).toHaveAttribute("aria-busy", "true");
    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    fireEvent.click(screen.getByRole("button", { name: "25 anggota per halaman" }));
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(3);
    expect(onPageSizeChange).toHaveBeenCalledExactlyOnceWith(25);
  });

  it("protects all member rows when the actor cannot manage members", () => {
    render(
      <MemberTable
        users={members.slice(0, 2)}
        canManageMembers={false}
        canManagePrivilegedMembers
        onPageChange={vi.fn()}
        onEdit={vi.fn()}
        onResetPassword={vi.fn()}
        onToggleStatus={vi.fn()}
      />,
    );

    expect(screen.getAllByText("Dikelola Owner")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Ubah Ayu" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ubah Bima" })).not.toBeInTheDocument();
  });
});
