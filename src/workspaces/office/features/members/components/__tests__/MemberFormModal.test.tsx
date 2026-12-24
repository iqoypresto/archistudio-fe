// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { MemberFormModal } from "../MemberFormModal";

vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ value, disabled, onValueChange, children }: {
    value: string;
    disabled?: boolean;
    onValueChange: (value: string) => void;
    children: ReactNode;
  }) => <select aria-label="Peran" value={value} disabled={disabled} onChange={(event) => onValueChange(event.target.value)}>{children}</select>,
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
}));

const supervisor: UserListItem = {
  id: "member-1",
  name: "Ayu Putri",
  username: "ayu.putri",
  phone: "081234567890",
  role: "SUPERVISOR",
  jobTitle: "Supervisor Lapangan",
  isActive: true,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const admin: UserListItem = {
  ...supervisor,
  id: "member-admin",
  name: "Bima Admin",
  username: "bima.admin",
  role: "ADMIN",
  jobTitle: "Administrator",
};

const owner: UserListItem = {
  ...supervisor,
  id: "owner-1",
  name: "Owner Utama",
  username: "owner",
  role: "OWNER",
  jobTitle: "Owner",
};

function renderForm(overrides: Partial<Parameters<typeof MemberFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmitCreate = vi.fn();
  const onSubmitUpdate = vi.fn();
  const props = {
    isOpen: true,
    canManageMembers: true,
    canManagePrivilegedMembers: true,
    onClose,
    userToEdit: null,
    onSubmitCreate,
    onSubmitUpdate,
    isSubmitting: false,
    ...overrides,
  };
  return { ...render(<MemberFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

describe("MemberFormModal", () => {
  it("creates a member, showing manual password validation before submit", async () => {
    const { onSubmitCreate } = renderForm();
    expect(screen.getByRole("heading", { name: "Tambah Anggota Baru" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nama Lengkap"), { target: { value: "Rani Putri" } });
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "rani.putri" } });
    fireEvent.change(screen.getByLabelText("Nomor HP"), { target: { value: "081234567890" } });
    fireEvent.click(screen.getByRole("button", { name: "Buat Akun" }));
    expect(await screen.findByText("Kata sandi minimal 6 karakter.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Kata Sandi Awal"), { target: { value: "secure123" } });
    expect(screen.queryByText("Kata sandi minimal 6 karakter.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buat Akun" }));
    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledOnce());
    expect(onSubmitCreate).toHaveBeenCalledWith({
      name: "Rani Putri",
      username: "rani.putri",
      phone: "081234567890",
      role: "SUPERVISOR",
      jobTitle: "Supervisor",
      password: "secure123",
    });
  });

  it("allows a privileged manager to edit a member role and profile", async () => {
    const { onSubmitUpdate } = renderForm({ userToEdit: admin });
    expect(screen.getByRole("heading", { name: "Ubah Data Anggota" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Kata Sandi Awal")).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("combobox", { name: "Peran" }), { target: { value: "SITE_MANAGER" } });
    fireEvent.change(screen.getByLabelText("Nama Lengkap"), { target: { value: "Bima Pengelola" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));

    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledOnce());
    expect(onSubmitUpdate).toHaveBeenCalledWith("member-admin", {
      name: "Bima Pengelola",
      username: "bima.admin",
      phone: "081234567890",
      role: "SITE_MANAGER",
      jobTitle: "Administrator",
    });
  });

  it("locks role changes for an admin without privileged access, self edits, and Owner accounts", async () => {
    const { rerender, onSubmitUpdate } = renderForm({ userToEdit: supervisor, canManagePrivilegedMembers: false });
    const role = screen.getByRole("combobox", { name: "Peran" });
    expect(role).toBeDisabled();
    expect(screen.getByText("Admin hanya dapat mengelola Supervisor.")).toBeInTheDocument();

    rerender(
      <MemberFormModal
        isOpen
        actorId={supervisor.id}
        canManageMembers
        canManagePrivilegedMembers
        onClose={vi.fn()}
        userToEdit={supervisor}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={onSubmitUpdate}
        isSubmitting={false}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Peran" })).toBeDisabled();
    expect(screen.getByText("Anda tidak dapat mengubah peran akun Anda sendiri.")).toBeInTheDocument();

    rerender(
      <MemberFormModal
        isOpen
        actorId="another-user"
        canManageMembers
        canManagePrivilegedMembers
        onClose={vi.fn()}
        userToEdit={owner}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={onSubmitUpdate}
        isSubmitting={false}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Peran" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Peran" })).toHaveTextContent("Owner");
    expect(screen.getByText("Peran akun Owner terkunci dan tidak dapat diturunkan.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Nama Lengkap"), { target: { value: "Owner Baru" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("owner-1", expect.not.objectContaining({ role: expect.anything() })));
  });

  it("closes from cancel and prevents closing/submitting while a save is pending", () => {
    const { onClose, rerender } = renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();

    rerender(
      <MemberFormModal
        isOpen
        canManageMembers
        canManagePrivilegedMembers
        onClose={onClose}
        userToEdit={null}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={vi.fn()}
        isSubmitting
      />,
    );
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
  });
});
