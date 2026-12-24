// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/core/auth/auth.store";
import type { AuthUserProfile } from "@/core/types/auth.types";
import type { OfficeNavGroup } from "../office-nav.config";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import { useSidebarNavStore } from "../sidebar-nav.store";
import { useSidebar } from "@/shared/components/ui/sidebar";
import { OfficeAppShell } from "../OfficeAppShell";

const mocks = vi.hoisted(() => ({
  pathname: "/office/dashboard",
  params: {} as Record<string, unknown>,
  replace: vi.fn(),
  useProjectDetailQuery: vi.fn(),
  useLogoutMutation: vi.fn(),
  query: { data: undefined as unknown, isLoading: false, isError: false, error: undefined as unknown, refetch: vi.fn() },
  mutation: { mutateAsync: vi.fn(async () => undefined), isPending: false },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  usePathname: () => mocks.pathname,
  useParams: () => mocks.params,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) => (
    <a href={href} {...props} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>
  ),
}));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/core/auth/auth.hooks", () => ({ useLogoutMutation: mocks.useLogoutMutation }));
vi.mock("@/workspaces/office/features/projects/hooks/project.hooks", () => ({ useProjectDetailQuery: mocks.useProjectDetailQuery }));
vi.mock("@/workspaces/office/shell/OfficeRouteGuard", () => ({ OfficeRouteGuard: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@/workspaces/office/shell/OfficeSidebar", () => ({
  OfficeSidebar: ({ role, projectId, projectTitle, user, isLoggingOut, onLogout }: {
    role: string; projectId?: string; projectTitle: string; user: AuthUserProfile | null; isLoggingOut: boolean; onLogout: () => Promise<void>;
  }) => <section data-testid="office-sidebar" data-role={role} data-project-id={projectId ?? ""} data-project-title={projectTitle} data-user={user?.name ?? ""}>
    <button type="button" disabled={isLoggingOut} onClick={() => void onLogout()}>Trigger logout</button>
  </section>,
}));
vi.mock("@/workspaces/office/shell/WorkspaceBreadcrumbs", () => ({
  WorkspaceBreadcrumbs: ({ groups, projectTitle, projectHref }: { groups: OfficeNavGroup[]; projectTitle?: string; projectHref?: string }) => (
    <nav aria-label="Breadcrumb" data-project-title={projectTitle ?? ""} data-project-href={projectHref ?? ""}>
      {groups.flatMap(group => group.items).map(item => <span key={item.href}>{item.label}</span>)}
    </nav>
  ),
}));
vi.mock("@/workspaces/office/shell/FloatingAddProjectButton", () => ({
  FloatingAddProjectButton: ({ canManageProjects }: { canManageProjects: boolean }) => <div data-testid="add-project" data-can-manage={String(canManageProjects)} />,
}));

const user: AuthUserProfile = { id: "owner-1", name: "Ayu Putri", username: "ayu", phone: "08123456789", role: "OWNER", jobTitle: "Owner" };
const project: ProjectListItem = {
  id: "p-1", code: "AS-01", name: "Renovasi Kantor", location: "Jakarta", clientName: "ArchiStudio",
  startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [],
  createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
};

function setViewport(isMobile: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: isMobile, media: "(max-width: 1023px)", addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  });
  document.cookie = "archistudio-office-sidebar=; path=/; max-age=0";
}

function SidebarProbe() {
  const sidebar = useSidebar();
  return <output data-testid="sidebar-state" data-mobile={String(sidebar.isMobile)} data-open={String(sidebar.open)} data-open-mobile={String(sidebar.openMobile)} />;
}

describe("OfficeAppShell", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setViewport(false);
    useAuthStore.getState().setSession({ user });
    useSidebarNavStore.getState().reset();
    mocks.pathname = "/office/dashboard";
    Object.keys(mocks.params).forEach(key => delete mocks.params[key]);
    Object.assign(mocks.query, { data: undefined, isLoading: false, isError: false, error: undefined });
    Object.assign(mocks.mutation, { isPending: false });
    mocks.useProjectDetailQuery.mockReturnValue(mocks.query);
    mocks.useLogoutMutation.mockReturnValue(mocks.mutation);
  });

  afterEach(() => useAuthStore.getState().clearSession(false));

  it("renders global content without a project request and hides the dashboard breadcrumb", () => {
    mocks.query.isLoading = true;
    render(<OfficeAppShell><p data-testid="workspace-child">Dashboard body</p></OfficeAppShell>);

    expect(screen.getByTestId("workspace-child")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).not.toBeInTheDocument();
    expect(mocks.useProjectDetailQuery).toHaveBeenCalledWith("");
    expect(screen.getByTestId("office-sidebar")).toHaveAttribute("data-role", "OWNER");
    expect(screen.getByTestId("add-project")).toHaveAttribute("data-can-manage", "true");
  });

  it("passes project context into sidebar and breadcrumbs and renders the project child on success", () => {
    mocks.pathname = "/office/projects/p-1/drawings";
    mocks.params.projectId = "p-1";
    mocks.query.data = project;
    render(<OfficeAppShell><p data-testid="project-child">Drawing gallery</p></OfficeAppShell>);

    expect(mocks.useProjectDetailQuery).toHaveBeenCalledWith("p-1");
    expect(screen.getByTestId("office-sidebar")).toHaveAttribute("data-project-id", "p-1");
    expect(screen.getByTestId("office-sidebar")).toHaveAttribute("data-project-title", "AS-01 · Renovasi Kantor");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveAttribute("data-project-href", "/office/projects/p-1");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveTextContent("Drawing");
    expect(screen.getByTestId("project-child")).toBeInTheDocument();
  });

  it("uses AsyncStateView for project loading, error retry and missing-project states", async () => {
    mocks.pathname = "/office/projects/p-missing";
    mocks.params.projectId = "p-missing";
    mocks.query.isLoading = true;
    const { rerender } = render(<OfficeAppShell><p>Project body</p></OfficeAppShell>);
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    mocks.query.isLoading = false;
    mocks.query.isError = true;
    mocks.query.error = new Error("Project server offline");
    rerender(<OfficeAppShell><p>Project body</p></OfficeAppShell>);
    expect(screen.getByRole("alert")).toHaveTextContent("Project server offline");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(mocks.query.refetch).toHaveBeenCalledTimes(1);

    mocks.query.isError = false;
    mocks.query.error = undefined;
    mocks.query.data = undefined;
    rerender(<OfficeAppShell><p>Project body</p></OfficeAppShell>);
    expect(screen.getByRole("heading", { name: "Project tidak ditemukan" })).toBeInTheDocument();
    expect(screen.queryByText("Project body")).not.toBeInTheDocument();
  });

  it("prioritizes the explicit projectId prop and supports mobile and desktop sidebar triggers", () => {
    mocks.pathname = "/office/projects/from-route";
    mocks.params.projectId = "from-route";
    mocks.query.data = project;
    const { rerender } = render(<OfficeAppShell projectId="explicit"><SidebarProbe /></OfficeAppShell>);
    expect(mocks.useProjectDetailQuery).toHaveBeenCalledWith("explicit");
    expect(screen.getByTestId("sidebar-state")).toHaveAttribute("data-mobile", "false");
    fireEvent.click(screen.getByRole("button", { name: /Ciutkan sidebar/ }));
    expect(screen.getByTestId("sidebar-state")).toHaveAttribute("data-open", "false");

    setViewport(true);
    rerender(<OfficeAppShell projectId="explicit"><SidebarProbe /></OfficeAppShell>);
    expect(screen.getByTestId("sidebar-state")).toHaveAttribute("data-mobile", "true");
    expect(screen.getByRole("button", { name: "Buka menu akun dan navigasi (Ayu Putri)" })).toHaveTextContent("AP");
    fireEvent.click(screen.getByRole("button", { name: "Buka menu akun dan navigasi (Ayu Putri)" }));
    expect(screen.getByTestId("sidebar-state")).toHaveAttribute("data-open-mobile", "true");
  });

  it("clears project navigation and redirects after a successful logout", async () => {
    useSidebarNavStore.getState().setProjectSectionOpen(true);
    render(<OfficeAppShell><p>Content</p></OfficeAppShell>);
    fireEvent.click(screen.getByRole("button", { name: "Trigger logout" }));

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/login"));
    expect(mocks.mutation.mutateAsync).toHaveBeenCalledTimes(1);
    expect(useSidebarNavStore.getState().projectSectionPreference).toBeNull();
  });

  it("falls back to ADMIN without a user and formats short or blank account initials", () => {
    useAuthStore.getState().clearSession(false);
    const anonymous = render(<OfficeAppShell><p>Anonymous workspace</p></OfficeAppShell>);
    expect(screen.getByTestId("office-sidebar")).toHaveAttribute("data-role", "ADMIN");
    expect(screen.getByTestId("add-project")).toHaveAttribute("data-can-manage", "false");
    expect(screen.queryByRole("button", { name: /Buka menu akun/ })).not.toBeInTheDocument();
    anonymous.unmount();

    useAuthStore.getState().setSession({ user: { ...user, name: "Sari" } });
    const shortName = render(<OfficeAppShell><p>Short name workspace</p></OfficeAppShell>);
    expect(screen.getByRole("button", { name: /Buka menu akun/ })).toHaveTextContent("SA");
    shortName.unmount();

    useAuthStore.getState().setSession({ user: { ...user, name: "   " } });
    render(<OfficeAppShell><p>Blank name workspace</p></OfficeAppShell>);
    expect(screen.getByRole("button", { name: /Buka menu akun dan navigasi/ })).toHaveTextContent("U");
  });
});
