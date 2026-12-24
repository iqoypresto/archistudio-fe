// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUserProfile } from "@/core/types/auth.types";
import { SupervisorMainMenu } from "../SupervisorMainMenu";

const mocks = vi.hoisted(() => ({
  user: null as AuthUserProfile | null,
  logoutPending: false,
  mutateAsync: vi.fn(),
  release: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push, replace: mocks.replace }) }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (state: { user: AuthUserProfile | null }) => unknown) => selector({ user: mocks.user }) }));
vi.mock("@/core/auth/auth.hooks", () => ({ useLogoutMutation: () => ({ isPending: mocks.logoutPending, mutateAsync: mocks.mutateAsync }) }));
vi.mock("@/workspaces/fields/supervisor/hooks/use-supervisor-account-back", () => ({ useSupervisorAccountBack: () => mocks.release }));
vi.mock("./SupervisorProfileAvatar", () => ({ SupervisorProfileAvatar: () => <span>Supervisor avatar</span> }));
vi.mock("@/shared/components/ui/drawer", async () => {
  const React = await import("react");
  type DrawerContextValue = { open: boolean; onOpenChange: (open: boolean) => void };
  const DrawerContext = React.createContext<DrawerContextValue>({ open: false, onOpenChange: () => undefined });
  const Drawer = ({ open, onOpenChange, children }: DrawerContextValue & { children: ReactNode }) => (
    <DrawerContext.Provider value={{ open, onOpenChange }}>{children}</DrawerContext.Provider>
  );
  const DrawerTrigger = ({ children, "aria-label": label, title }: { children: ReactNode; "aria-label": string; title: string }) => {
    const drawer = React.useContext(DrawerContext);
    return <button type="button" aria-label={label} title={title} onClick={() => drawer.onOpenChange(!drawer.open)}>{children}</button>;
  };
  const DrawerContent = ({ children }: { children: ReactNode }) => {
    const drawer = React.useContext(DrawerContext);
    return drawer.open ? <section role="dialog" aria-label="Akun Supervisor">{children}<button type="button" aria-label="Simulate drawer close" onClick={() => drawer.onOpenChange(false)}>Close overlay</button></section> : null;
  };
  const DrawerClose = ({ children, "aria-label": label, render }: { children: ReactNode; "aria-label": string; render: ReactNode }) => {
    const drawer = React.useContext(DrawerContext);
    const disabled = React.isValidElement<{ disabled?: boolean }>(render) && Boolean(render.props.disabled);
    return <button type="button" aria-label={label} disabled={disabled} onClick={() => drawer.onOpenChange(false)}>{children}</button>;
  };
  return {
    Drawer, DrawerTrigger, DrawerContent, DrawerClose,
    DrawerTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
    DrawerDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  };
});

const user: AuthUserProfile = { id: "user-1", name: "Rani Supervisor", username: "rani", phone: "08123", role: "SUPERVISOR", jobTitle: "Pengawas Lapangan" };

function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: "Buka akun Supervisor" }));
  return screen.getByRole("dialog", { name: "Akun Supervisor" });
}

describe("SupervisorMainMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user = user;
    mocks.logoutPending = false;
    mocks.mutateAsync.mockResolvedValue(undefined);
    mocks.release.mockResolvedValue(undefined);
  });

  it("opens the account drawer with identity and navigates to profile after release", async () => {
    render(<SupervisorMainMenu />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    openMenu();
    expect(screen.getByText("Rani Supervisor")).toBeInTheDocument();
    expect(screen.getByText("Pengawas Lapangan")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Profil Saya/ }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/fields/supervisor/account"));
    expect(mocks.release).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("navigates to help and closes the drawer", async () => {
    render(<SupervisorMainMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: /Pusat Bantuan/ }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/fields/supervisor/help"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("waits for release before navigating and blocks other actions while busy", async () => {
    let finishRelease!: () => void;
    mocks.release.mockReturnValue(new Promise<void>((resolve) => { finishRelease = resolve; }));
    render(<SupervisorMainMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: /Profil Saya/ }));

    expect(mocks.release).toHaveBeenCalledOnce();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Pusat Bantuan/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tutup akun Supervisor" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Simulate drawer close" }));
    expect(screen.getByRole("dialog", { name: "Akun Supervisor" })).toBeInTheDocument();

    finishRelease();
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/fields/supervisor/account"));
  });

  it("logs out and replaces the route after a successful mutation", async () => {
    const order: string[] = [];
    mocks.release.mockImplementation(async () => { order.push("release"); });
    mocks.mutateAsync.mockImplementation(async () => { order.push("logout"); });
    render(<SupervisorMainMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Keluar dari Akun (Logout)" }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login"));
    expect(order).toEqual(["release", "logout"]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("still replaces the route after logout failure", async () => {
    mocks.mutateAsync.mockRejectedValue(new Error("logout failed"));
    render(<SupervisorMainMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Keluar dari Akun (Logout)" }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login"));
    expect(mocks.mutateAsync).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("blocks closing the drawer when the logout mutation is already pending", () => {
    const view = render(<SupervisorMainMenu />);
    openMenu();
    mocks.logoutPending = true;
    view.rerender(<SupervisorMainMenu />);
    expect(screen.getByRole("button", { name: "Memproses…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tutup akun Supervisor" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Simulate drawer close" }));
    expect(screen.getByRole("dialog", { name: "Akun Supervisor" })).toBeInTheDocument();
  });

  it("closes the drawer from its close control when idle", () => {
    render(<SupervisorMainMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Tutup akun Supervisor" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
