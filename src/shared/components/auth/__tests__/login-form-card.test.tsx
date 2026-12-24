// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginFormCard } from "../LoginFormCard";
const state = vi.hoisted(() => ({ mutateAsync: vi.fn(), isPending: false, error: null as unknown, replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: state.replace }) }));
vi.mock("@/core/auth/auth.hooks", () => ({ useLoginMutation: () => state }));
describe("Login form", () => {
  beforeEach(() => { state.isPending = false; state.error = null; });
  function fill() {
    fireEvent.change(screen.getByLabelText("Nomor HP atau Username"), { target: { value: "  andre  " } });
    fireEvent.change(screen.getByLabelText("Kata Sandi"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
  }
  it("validates blank credentials before sending a request", async () => {
    render(<LoginFormCard />);
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByText("Masukkan nomor HP atau username.")).toBeVisible();
    expect(screen.getByText("Kata sandi minimal 6 karakter.")).toBeVisible();
    expect(state.mutateAsync).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Kata Sandi")).toHaveAttribute("aria-invalid", "true");
  });
  it("toggles password visibility", () => {
    render(<LoginFormCard />);
    expect(screen.getByLabelText("Kata Sandi")).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan kata sandi" }));
    expect(screen.getByLabelText("Kata Sandi")).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Sembunyikan kata sandi" }));
    expect(screen.getByLabelText("Kata Sandi")).toHaveAttribute("type", "password");
  });
  it("submits normalized credentials and routes the authenticated role", async () => {
    state.mutateAsync.mockResolvedValue({ user: { role: "OWNER" } });
    render(<LoginFormCard />); fill();
    await waitFor(() => expect(state.replace).toHaveBeenCalledWith("/office/dashboard"));
    expect(state.mutateAsync).toHaveBeenCalledWith({ identifier: "andre", password: "password123" });
  });
  it("handles rejected login, displays errors, and disables pending submission", async () => {
    state.mutateAsync.mockRejectedValue(new Error("Wrong password"));
    const { rerender } = render(<LoginFormCard />); fill();
    await waitFor(() => expect(state.mutateAsync).toHaveBeenCalledOnce());
    expect(state.replace).not.toHaveBeenCalled();
    state.error = new Error("Wrong password"); state.isPending = true;
    rerender(<LoginFormCard />);
    expect(screen.getByRole("alert")).toHaveTextContent("Wrong password");
    expect(screen.getByRole("button", { name: "Memeriksa akun..." })).toBeDisabled();
  });
});
