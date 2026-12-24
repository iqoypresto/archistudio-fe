// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUserProfile, UserRole } from "@/core/types/auth.types";
import type { OfficeNavGroup } from "../office-nav.config";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";
import { SidebarProvider, useSidebar } from "@/shared/components/ui/sidebar";
import { OfficeSidebar } from "../OfficeSidebar";

vi.mock("next/link", () => ({
  default: ({ href, children, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) => (
    <a href={href} {...props} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>
  ),
}));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/workspaces/office/shell/ProjectNavList", () => ({
  ProjectNavList: ({ groups, onNavigate, layoutGroupId }: { groups: OfficeNavGroup[]; onNavigate?: () => void; layoutGroupId: string }) => (
    <nav aria-label={layoutGroupId} data-testid={layoutGroupId} data-labels={groups.flatMap(group => [group.label, ...group.items.map(item => item.label)]).join("|")}>
      <button type="button" onClick={onNavigate}>Pilih tautan navigasi</button>
    </nav>
  ),
}));
vi.mock("@/workspaces/office/shell/ProjectNavigation", () => ({
  ProjectNavigation: ({ projectId, activeProject, role, onNavigate, layoutGroupId }: {
    projectId?: string; activeProject?: ProjectListItem | null; role: UserRole; onNavigate?: () => void; layoutGroupId: string;
  }) => <section data-testid={layoutGroupId} data-role={role} data-project-id={projectId ?? ""} data-active-project={activeProject?.id ?? ""}>
    <button type="button" onClick={onNavigate}>Pilih project</button>
  </section>,
}));

let viewportMobile = false;
function setViewport(isMobile: boolean) {
  viewportMobile = isMobile;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: viewportMobile, media: "(max-width: 1023px)", addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  });
  Object.defineProperty(window, "scrollTo", { configurable: true, value: vi.fn() });
  document.cookie = "archistudio-office-sidebar=; path=/; max-age=0";
}

function MobileSidebarControls() {
  const { setOpenMobile } = useSidebar();
  return <button type="button" onClick={() => setOpenMobile(true)}>Open sidebar</button>;
}

const user: AuthUserProfile = { id: "owner-1", name: "Ayu Putri", username: "ayu", phone: "08123456789", role: "OWNER", jobTitle: "Owner" };
const project: ProjectListItem = {
  id: "p-1", code: "AS-01", name: "Renovasi Kantor", location: "Jakarta", clientName: "ArchiStudio",
  startDate: "2026-01-01", endDate: null, status: "BERJALAN", timezone: "Asia/Jakarta", routineHolidays: [],
  createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
};
const onLogout = vi.fn(async () => undefined);

describe("OfficeSidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setViewport(false);
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows the expanded desktop sidebar, role-filtered routes, project context and account footer", () => {
    render(
      <SidebarProvider>
        <OfficeSidebar role="OWNER" projectId="p-1" project={project} projectTitle="AS-01 · Renovasi Kantor" user={user} onLogout={onLogout} isLoggingOut={false} />
      </SidebarProvider>,
    );
    expect(document.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("link", { name: "ArchiStudio beranda" })).toHaveAttribute("href", "/office/dashboard");
    expect(screen.getByTestId("office-global-navigation").getAttribute("data-labels")).toContain("Laporan Harian");
    expect(screen.getByTestId("office-project-navigation")).toHaveAttribute("data-role", "OWNER");
    expect(screen.getByTestId("office-project-navigation")).toHaveAttribute("data-project-id", "p-1");
    expect(screen.getByTestId("office-project-navigation")).toHaveAttribute("data-active-project", "p-1");
    expect(screen.getByText("Ayu Putri")).toBeInTheDocument();
    expect(screen.getByText("Owner")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("shows a compact opener and icon-only account state when collapsed", () => {
    render(
      <SidebarProvider defaultOpen={false}>
        <OfficeSidebar role="ADMIN" projectTitle="Internal Office" user={user} onLogout={onLogout} isLoggingOut />
      </SidebarProvider>,
    );
    expect(document.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-state", "collapsed");
    expect(screen.getByRole("button", { name: "Buka sidebar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keluar" })).toBeDisabled();
    expect(screen.queryByText("Owner")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buka sidebar" }));
    expect(document.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("link", { name: "ArchiStudio beranda" })).toBeInTheDocument();
  });

  it("opens the mobile drawer and closes it on explicit close or navigation", async () => {
    setViewport(true);
    render(
      <SidebarProvider>
        <OfficeSidebar role="ADMIN" projectTitle="Internal Office" user={user} onLogout={onLogout} isLoggingOut={false} />
        <MobileSidebarControls />
      </SidebarProvider>,
    );
    expect(document.querySelector('[data-slot="sidebar"]')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open sidebar" }));
    expect(await screen.findByRole("button", { name: "Tutup menu navigasi" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup menu navigasi" }));
    await waitFor(() => expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Open sidebar" }));
    expect(await screen.findByRole("button", { name: "Pilih tautan navigasi" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pilih tautan navigasi" }));
    await waitFor(() => expect(document.querySelector('[data-slot="sidebar"][data-mobile="true"]')).not.toBeInTheDocument());
  });

  it("omits the account footer when no user is present and keeps project navigation role-aware", () => {
    render(
      <SidebarProvider>
        <OfficeSidebar role="ADMIN" projectTitle="Internal Office" user={null} onLogout={onLogout} isLoggingOut={false} />
      </SidebarProvider>,
    );
    expect(screen.queryByRole("button", { name: "Keluar" })).not.toBeInTheDocument();
    expect(screen.getByTestId("office-project-navigation")).toHaveAttribute("data-role", "ADMIN");
    expect(screen.getByTestId("office-global-navigation").getAttribute("data-labels")).not.toContain("Freelance");
  });
});
