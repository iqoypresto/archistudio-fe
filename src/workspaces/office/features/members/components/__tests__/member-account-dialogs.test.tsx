// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { ConfirmToggleStatusDialog } from "../ConfirmToggleStatusDialog";
import { ResetPasswordModal } from "../ResetPasswordModal";

const user: UserListItem = {
  id: "member-1",
  name: "Ayu Putri",
  username: "ayu.putri",
  phone: "081234567890",
  role: "SITE_MANAGER",
  jobTitle: "Pengelola Lapangan",
  isActive: true,
  activeAreaCount: 3,
  managedProjectCount: 2,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("ResetPasswordModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders only when open and shows the target account context", () => {
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    const view = render(
      <ResetPasswordModal isOpen={false} onClose={onClose} targetUser={user} onSubmit={onSubmit} isSubmitting={false} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(
      <ResetPasswordModal isOpen onClose={onClose} targetUser={user} onSubmit={onSubmit} isSubmitting={false} />,
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("Reset Kata Sandi");
    expect(screen.getByRole("dialog")).toHaveTextContent("Ayu Putri");
    expect(screen.getByRole("dialog")).toHaveTextContent("@ayu.putri");
    expect(screen.getByLabelText("Kata Sandi Baru")).toBeInTheDocument();
  });

  it("validates password length and matching confirmation before submitting", async () => {
    const onSubmit = vi.fn();
    render(<ResetPasswordModal isOpen onClose={vi.fn()} targetUser={user} onSubmit={onSubmit} isSubmitting={false} />);

    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    expect(await screen.findByText("Kata sandi minimal 6 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Konfirmasi kata sandi minimal 6 karakter.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Kata Sandi Baru"), { target: { value: "secret-1" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "secret-2" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    expect(await screen.findByText("Konfirmasi kata sandi baru tidak sesuai.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "secret-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("member-1", "secret-1"));
  });

  it("disables password actions while submission is pending", () => {
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    render(<ResetPasswordModal isOpen onClose={onClose} targetUser={user} onSubmit={onSubmit} isSubmitting />);

    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("ConfirmToggleStatusDialog", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns nothing without a target and can be closed while open", () => {
    const onClose = vi.fn();
    const view = render(
      <ConfirmToggleStatusDialog isOpen onClose={onClose} targetUser={null} onConfirm={vi.fn()} isSubmitting={false} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(
      <ConfirmToggleStatusDialog isOpen onClose={onClose} targetUser={user} onConfirm={vi.fn()} isSubmitting={false} />,
    );
    expect(screen.getByRole("heading", { name: "Nonaktifkan Akun Pengguna?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("warns about active workload and confirms deactivation", () => {
    const onConfirm = vi.fn();
    render(<ConfirmToggleStatusDialog isOpen onClose={vi.fn()} targetUser={user} onConfirm={onConfirm} isSubmitting={false} />);

    expect(screen.getByText(/2 proyek aktif sebagai Site Manager dan 3 area aktif/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nonaktifkan Akun" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Nonaktifkan Akun" }));
    expect(onConfirm).toHaveBeenCalledWith("member-1", false);
  });

  it("confirms reactivation and disables actions while processing", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmToggleStatusDialog
        isOpen
        onClose={onClose}
        targetUser={{ ...user, isActive: false, activeAreaCount: 0, managedProjectCount: 0 }}
        onConfirm={onConfirm}
        isSubmitting
      />,
    );

    expect(screen.getByRole("heading", { name: "Aktifkan Kembali Akun?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Memproses..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Memproses..." }));
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
