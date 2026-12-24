// @vitest-environment jsdom
import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
import { ManagerAccountDrawer } from "../ManagerAccountDrawer";
import { ManagerAsyncStateView } from "../ManagerAsyncStateView";
import { ManagerDialog, ManagerDialogContent } from "../ManagerDialog";
import { ManagerFilePreview } from "../ManagerFilePreview";
import { SiteManagerAppShell } from "../SiteManagerAppShell";

const state = vi.hoisted(() => ({
  pathname: "/fields/site-manager/home", user: { name: "Dina Putri", username: "dina" } as { name?: string; username?: string } | undefined,
  me: { data: { isActive: true } as { isActive?: boolean } | undefined }, logout: { isPending: false, mutate: vi.fn() },
  router: { push: vi.fn(), replace: vi.fn(), back: vi.fn() }, drawerChange: undefined as ((open: boolean) => void) | undefined,
  backClose: undefined as (() => void) | undefined, closeOverlay: vi.fn(async () => undefined), asyncProps: undefined as Record<string, unknown> | undefined,
  dialogProps: undefined as { open: boolean; onOpenChange: (open: boolean) => void } | undefined, filePreviewProps: undefined as Record<string, unknown> | undefined,
}));
vi.mock("next/navigation", () => ({ usePathname: () => state.pathname, useRouter: () => state.router }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (value: { user: typeof state.user }) => unknown) => selector({ user: state.user }) }));
vi.mock("@/core/auth/auth.hooks", () => ({ useMeQuery: () => state.me, useLogoutMutation: () => state.logout }));
vi.mock("../use-manager-overlay-back", () => ({
  useManagerOverlayBack: (_open: boolean, onClose: () => void) => { state.backClose = onClose; },
  closeManagerOverlayBeforeNavigation: state.closeOverlay,
}));
vi.mock("@/shared/components/ui/button", () => ({
  Button: ({ children, render, nativeButton: _native, variant: _variant, size: _size, ...props }: { children?: ReactNode; render?: unknown; nativeButton?: boolean; variant?: string; size?: string; [key: string]: unknown }) => {
    void _native; void _variant; void _size; void render;
    return <button {...props}>{children}</button>;
  },
}));
vi.mock("@/shared/components/ui/drawer", () => ({
  Drawer: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => { state.drawerChange = onOpenChange; return <div data-drawer-open={String(open)}>{children}</div>; },
  DrawerTrigger: ({ children, ...props }: { children?: ReactNode; [key: string]: unknown }) => <button {...props} onClick={() => state.drawerChange?.(true)}>{children}</button>,
  DrawerClose: ({ children, ...props }: { children?: ReactNode; [key: string]: unknown }) => <button {...props} onClick={() => state.drawerChange?.(false)}>{children}</button>,
  DrawerContent: ({ children }: { children: ReactNode }) => <section>{children}</section>,
  DrawerDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DrawerTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));
vi.mock("@/shared/components/ui/AsyncStateView", () => ({
  AsyncStateView: (props: Record<string, unknown>) => { state.asyncProps = props; return <div data-testid="async-state-view">Async state</div>; },
}));
vi.mock("@/shared/components/ui/CachedAsyncStateView", () => ({
  CachedAsyncStateView: (props: Record<string, unknown> & { loadingFallback?: ReactNode }) => { state.asyncProps = props; return <div data-testid="cached-state-view">{props.loadingFallback}</div>; },
}));
vi.mock("@/shared/components/ui/dialog", () => ({
  Dialog: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => { state.dialogProps = { open, onOpenChange }; return <div data-dialog-open={String(open)}>{children}<button onClick={() => onOpenChange(false)}>Dismiss dialog</button></div>; },
  DialogContent: ({ children, className, overlayClassName, ...props }: { children: ReactNode; className?: string; overlayClassName?: string; [key: string]: unknown }) => <div role="dialog" data-testid="dialog-content" className={className} data-overlay-class={overlayClassName} {...props}>{children}</div>,
  DialogDescription: ({ children }: { children?: ReactNode }) => <p>{children}</p>,
  DialogTitle: ({ children }: { children?: ReactNode }) => <h2>{children}</h2>,
}));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: (props: Record<string, unknown>) => { state.filePreviewProps = props; return <div data-testid="project-preview" />; },
}));
vi.mock("../ManagerWorkspaceFrame", () => ({
  ManagerWorkspaceFrame: ({ pageHeader, header, navigation, children }: { pageHeader: boolean; header?: ReactNode; navigation?: ReactNode; children: ReactNode }) => <div data-testid="workspace-frame" data-page-header={String(pageHeader)}>{header}<main>{children}</main>{navigation}</div>,
}));
vi.mock("../ManagerHeader", () => ({
  ManagerHeader: ({ home, title, centered, children }: { home: boolean; title: string; centered: boolean; children: ReactNode }) => <header data-home={String(home)} data-centered={String(centered)}>{title}{children}</header>,
}));
vi.mock("../ManagerBackButton", () => ({
  ManagerBackButton: ({ label = "Kembali", onClick }: { label?: string; onClick?: () => void }) => <button onClick={onClick}>{label}</button>,
}));
vi.mock("../SiteManagerBottomNavigation", () => ({ SiteManagerBottomNavigation: () => <nav>Bottom navigation</nav> }));

function accountDrawer() { return render(<ManagerAccountDrawer />); }

describe("manager shell state and overlay components", () => {
  beforeEach(() => {
    state.pathname = "/fields/site-manager/home"; state.user = { name: "Dina Putri", username: "dina" }; state.me = { data: { isActive: true } };
    state.logout = { isPending: false, mutate: vi.fn() }; state.drawerChange = undefined; state.backClose = undefined; state.closeOverlay.mockClear();
    state.asyncProps = undefined; state.dialogProps = undefined; state.filePreviewProps = undefined;
    state.router.push.mockReset(); state.router.replace.mockReset(); state.router.back.mockReset();
  });

  it("opens account drawer, shows identity state, and navigates to help/profile after overlay cleanup", async () => {
    const view = accountDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Buka akun dan pengaturan" }));
    expect(screen.getByRole("heading", { name: "Akun & Pengaturan" })).toBeInTheDocument();
    expect(screen.getByText("DP")).toBeInTheDocument();
    expect(screen.getByText("Site Manager · Aktif")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Pusat Bantuan/ }));
    await waitFor(() => expect(state.router.push).toHaveBeenCalledWith("/fields/site-manager/help"));
    expect(state.closeOverlay).toHaveBeenCalledOnce();
    expect(view.container.querySelector("[data-drawer-open='false']")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buka akun dan pengaturan" }));
    fireEvent.click(screen.getByRole("button", { name: /Profil Saya/ }));
    await waitFor(() => expect(state.router.push).toHaveBeenCalledWith("/fields/site-manager/account"));
  });

  it("logs out after overlay cleanup and replaces the route when logout settles", async () => {
    const view = accountDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Buka akun dan pengaturan" }));
    fireEvent.click(screen.getByRole("button", { name: /Keluar dari Akun/ }));
    await waitFor(() => expect(state.logout.mutate).toHaveBeenCalledOnce());
    expect(state.logout.mutate).toHaveBeenCalledWith(undefined, expect.objectContaining({ onSettled: expect.any(Function) }));
    const options = state.logout.mutate.mock.calls[0]?.[1] as { onSettled: () => void };
    options.onSettled();
    expect(state.router.replace).toHaveBeenCalledWith("/login");
    expect(state.closeOverlay).toHaveBeenCalledOnce();
    view.unmount();
  });

  it("blocks drawer actions while logout is pending and closes on overlay back", () => {
    state.logout = { isPending: true, mutate: vi.fn() };
    const view = accountDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Buka akun dan pengaturan" }));
    expect(screen.getByRole("button", { name: /Pusat Bantuan/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Memproses…" })).toBeDisabled();
    state.logout = { isPending: false, mutate: vi.fn() };
    view.rerender(<ManagerAccountDrawer />);
    act(() => state.backClose?.());
    expect(view.container.querySelector("[data-drawer-open='false']")).toBeInTheDocument();
  });

  it("uses the plain async state view when skeletons are disabled", () => {
    render(<ManagerAsyncStateView skeleton={false} isLoading isError={false} data={undefined} loadingFallback={<span>wait</span>}>{() => <p>success</p>}</ManagerAsyncStateView>);
    expect(screen.getByTestId("async-state-view")).toBeInTheDocument();
    expect(state.asyncProps).toMatchObject({ isLoading: true, loadingFallback: <span>wait</span> });
  });

  it("uses cached async state with supplied and default loading fallbacks", () => {
    const view = render(<ManagerAsyncStateView isLoading isError={false} data={undefined} isFetching isPlaceholderData loadingFallback={<span>custom fallback</span>}>{() => <p>success</p>}</ManagerAsyncStateView>);
    expect(screen.getByTestId("cached-state-view")).toHaveTextContent("custom fallback");
    expect(state.asyncProps).toMatchObject({ isLoading: true, isFetching: true, isPlaceholderData: true, loadingFallback: <span>custom fallback</span> });
    view.rerender(<ManagerAsyncStateView skeleton="control" isLoading isError={false} data={undefined}>{() => <p>success</p>}</ManagerAsyncStateView>);
    expect(document.querySelector('[data-manager-skeleton="control"]')).toBeInTheDocument();
  });

  it("forwards dialog state and composes content and overlay classes", () => {
    const onOpenChange = vi.fn();
    render(<ManagerDialog open onOpenChange={onOpenChange}><ManagerDialogContent className="custom-dialog" overlayClassName="custom-backdrop"><p>Dialog content</p></ManagerDialogContent></ManagerDialog>);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("dialog-content")).toHaveClass("site-manager-portal", "custom-dialog");
    expect(screen.getByTestId("dialog-content")).toHaveAttribute("data-overlay-class", expect.stringContaining("custom-backdrop"));
    fireEvent.click(screen.getByRole("button", { name: "Dismiss dialog" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    state.backClose?.();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("passes file visibility and retry behavior through the preview wrapper", () => {
    const onClose = vi.fn();
    const file = { id: "file-1", fileName: "Drawing.pdf", contentPath: "/files/1", mimeType: "application/pdf", sizeBytes: 1 } as ProjectFilePreviewItem;
    const view = render(<ManagerFilePreview file={null} onClose={onClose} />);
    expect(state.filePreviewProps).toMatchObject({ file: null, onClose, showImageRetry: true });
    view.rerender(<ManagerFilePreview file={file} onClose={onClose} />);
    expect(state.filePreviewProps).toMatchObject({ file, onClose, showImageRetry: true });
    state.backClose?.();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("builds route-specific app-shell headers, navigation, and back destinations", () => {
    state.pathname = "/fields/site-manager/home";
    const view = render(<SiteManagerAppShell><p>Home</p></SiteManagerAppShell>);
    expect(screen.getByRole("banner")).toHaveAttribute("data-home", "true");
    expect(screen.getByRole("navigation")).toHaveTextContent("Bottom navigation");
    expect(screen.queryByRole("button", { name: "Kembali" })).not.toBeInTheDocument();

    state.pathname = "/fields/site-manager/account";
    view.rerender(<SiteManagerAppShell><p>Account</p></SiteManagerAppShell>);
    expect(screen.getByRole("banner")).toHaveAttribute("data-centered", "true");
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Beranda" }));
    expect(state.router.replace).toHaveBeenCalledWith("/fields/site-manager/home");

    state.pathname = "/fields/site-manager/projects/project-1";
    view.rerender(<SiteManagerAppShell><p>Project</p></SiteManagerAppShell>);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(state.router.push).toHaveBeenCalledWith("/fields/site-manager/projects");
    view.unmount();
  });

  it("omits shell headers on page-owned routes and uses browser back when history exists", () => {
    state.pathname = "/fields/site-manager/reports/new";
    const view = render(<SiteManagerAppShell><p>Report form</p></SiteManagerAppShell>);
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.getByTestId("workspace-frame")).toHaveAttribute("data-page-header", "true");
    const originalLength = window.history.length;
    Object.defineProperty(window.history, "length", { configurable: true, value: 2 });
    state.pathname = "/fields/site-manager/projects/project-1";
    view.rerender(<SiteManagerAppShell><p>Project</p></SiteManagerAppShell>);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(state.router.back).toHaveBeenCalledOnce();
    Object.defineProperty(window.history, "length", { configurable: true, value: originalLength });
    view.unmount();
  });
});
