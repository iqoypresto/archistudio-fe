// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemberMobileCard } from "../MemberMobileCard";
import type { UserListItem } from "../../types/user.types";
const row: UserListItem = { id: "u", name: "Budi", username: "budi", phone: "", role: "SUPERVISOR", jobTitle: "", isActive: true, createdAt: "2026-01-01", updatedAt: "2026-01-01" };
describe("Mobile member controls", () => {
  it("forwards edit, reset and status actions and includes workload information", () => {
    const edit = vi.fn(), reset = vi.fn(), toggle = vi.fn();
    const item = { ...row, phone: "081234567890", jobTitle: "Pengawas", activeAreaCount: 2, managedProjectCount: 1 };
    render(<MemberMobileCard row={item} isSelf={false} isProtectedFromAdmin={false} onEdit={edit} onResetPassword={reset} onToggleStatus={toggle} />);
    expect(screen.getByText(/1 proyek.*2 area aktif/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Ubah Budi" })); expect(edit).toHaveBeenCalledWith(item);
    fireEvent.click(screen.getByRole("button", { name: "Reset sandi Budi" })); expect(reset).toHaveBeenCalledWith(item);
    fireEvent.click(screen.getByRole("button", { name: "Nonaktifkan Budi" })); expect(toggle).toHaveBeenCalledWith(item);
  });
  it("protects the current account from self-deactivation and falls back for missing contact details", () => {
    const view = render(<MemberMobileCard row={row} isSelf isProtectedFromAdmin={false} onEdit={() => {}} onResetPassword={() => {}} onToggleStatus={() => {}} />);
    expect(screen.getByText("(Anda)")).toBeVisible(); expect(screen.getByText(/Tanpa HP/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Nonaktifkan Budi" })).not.toBeInTheDocument();
    view.rerender(<MemberMobileCard row={{ ...row, isActive: false }} isSelf={false} isProtectedFromAdmin onEdit={() => {}} onResetPassword={() => {}} onToggleStatus={() => {}} />);
    expect(screen.getByText("Nonaktif")).toBeVisible(); expect(screen.getByText("Dikelola Owner")).toBeVisible(); expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("offers reactivation for an inactive editable account", () => {
    const toggle = vi.fn(); const item = { ...row, isActive: false };
    render(<MemberMobileCard row={item} isSelf={false} isProtectedFromAdmin={false} onEdit={() => {}} onResetPassword={() => {}} onToggleStatus={toggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Aktifkan Budi" })); expect(toggle).toHaveBeenCalledWith(item);
  });
});
