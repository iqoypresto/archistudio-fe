// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { ResetPasswordModal } from "../ResetPasswordModal";

const user: UserListItem = {
  id: "user-1", name: "Ayu", username: "ayu", phone: "0812345678", role: "SUPERVISOR", jobTitle: "Pengawas",
  isActive: true, createdAt: "2026-12-01", updatedAt: "2026-12-01",
};

describe("ResetPasswordModal", () => {
  it("validates minimum length and matching confirmation before submitting", async () => {
    const onSubmit = vi.fn();
    render(<ResetPasswordModal isOpen onClose={vi.fn()} targetUser={user} onSubmit={onSubmit} isSubmitting={false} />);

    fireEvent.change(screen.getByLabelText("Kata Sandi Baru"), { target: { value: "12345" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "other" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    expect(await screen.findByText("Kata sandi minimal 6 karakter.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Kata Sandi Baru"), { target: { value: "secret1" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "different" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    expect(await screen.findByText("Konfirmasi kata sandi baru tidak sesuai.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits the selected user's password and disables actions while saving", async () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    const view = render(<ResetPasswordModal isOpen onClose={onClose} targetUser={user} onSubmit={onSubmit} isSubmitting={false} />);
    fireEvent.change(screen.getByLabelText("Kata Sandi Baru"), { target: { value: "secret1" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("user-1", "secret1"));

    view.rerender(<ResetPasswordModal isOpen onClose={onClose} targetUser={user} onSubmit={onSubmit} isSubmitting />);
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
  });

  it("omits user context when no target exists and closes through the dialog callback", () => {
    const onClose = vi.fn();
    render(<ResetPasswordModal isOpen onClose={onClose} targetUser={null} onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.queryByText("Ayu")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not submit a valid password if the target disappears before submit", async () => {
    const onSubmit = vi.fn();
    render(<ResetPasswordModal isOpen onClose={vi.fn()} targetUser={null} onSubmit={onSubmit} isSubmitting={false} />);
    fireEvent.change(screen.getByLabelText("Kata Sandi Baru"), { target: { value: "secret1" } });
    fireEvent.change(screen.getByLabelText("Konfirmasi Sandi"), { target: { value: "secret1" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Kata Sandi" }));
    await waitFor(() => expect(screen.getByLabelText("Kata Sandi Baru")).toBeInTheDocument());
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
