// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteManagerBootstrap } from "../types/site-manager-bootstrap.types";
import { SiteManagerHomeContent } from "../components/SiteManagerHomeContent";
import { ManagerHomeShortcuts } from "../components/ManagerHomeShortcuts";
import { ManagerHomeProjects } from "../components/ManagerHomeProjects";
import { ManagerHelp } from "../components/ManagerHelp";
import { ManagerAccount } from "../components/ManagerAccount";

const state = vi.hoisted(() => ({ bootstrap: {} as Record<string, unknown>, user: undefined as { name?: string; username?: string; phone?: string } | undefined, profile: undefined as Record<string, unknown> | undefined }));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => <a href={href} {...props}>{children}</a> }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (selector: (value: { user: typeof state.user }) => unknown) => selector({ user: state.user }) }));
vi.mock("@/core/auth/auth.hooks", () => ({ useMeQuery: () => ({ data: state.profile }) }));
vi.mock("../hooks/use-site-manager-bootstrap", () => ({ useSiteManagerBootstrapQuery: () => state.bootstrap }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ isLoading, isError, error, data, onRetry, children, emptyTitle }: {
    isLoading?: boolean; isError?: boolean; error?: unknown; data?: SiteManagerBootstrap; onRetry?: () => void; emptyTitle?: string;
    children: (data: SiteManagerBootstrap) => React.ReactNode;
  }) => {
    if (isLoading) return <div role="status">Home data loading</div>;
    if (isError) return <div><p role="alert">{error instanceof Error ? error.message : "Home data failed"}</p><button onClick={onRetry}>Retry home data</button></div>;
    if (!data) return <p>{emptyTitle ?? "No data"}</p>;
    return <div data-testid="home-data">{children(data)}</div>;
  },
}));

function bootstrap(overrides: Partial<SiteManagerBootstrap> = {}): SiteManagerBootstrap {
  return {
    role: "SITE_MANAGER", generatedAt: "2026-12-23T00:00:00.000Z", businessDate: "2026-12-23",
    summary: { projectCount: 1, areaCount: 2, hasPendingReports: true },
    projects: [
      { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", areaCount: 2, supervisorCount: 2, unassignedSupervisorCount: 1 },
    ],
    areas: [
      { assignmentId: "as-1", startsOn: "2026-01-01", endsOn: null, area: { id: "area-1", code: "A-01", name: "Area Satu", project: { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", timezone: "Asia/Jakarta" } }, supervisor: { id: "spv-1", name: "Ayu" } },
      { assignmentId: "as-2", startsOn: "2026-01-01", endsOn: null, area: { id: "area-2", code: "A-02", name: "Area Dua", project: { id: "project-1", code: "P-01", name: "Project Satu", status: "BERJALAN", timezone: "Asia/Jakarta" } }, supervisor: { id: "spv-2", name: "Bima" } },
    ],
    ...overrides,
  };
}

beforeEach(() => { state.bootstrap = { isLoading: false, isError: false, data: bootstrap(), refetch: vi.fn() }; state.user = undefined; state.profile = undefined; });

describe("site manager home surfaces", () => {
  it("renders absent identity and active profile states without invented account details", () => {
    const view = render(<ManagerAccount />);
    expect(screen.getByRole("heading", { name: "Site Manager" })).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    state.profile = { name: "Active Manager", username: "active", phone: "0800000000", isActive: true };
    view.rerender(<ManagerAccount />);
    expect(screen.getByText("Site Manager · Aktif")).toBeInTheDocument();
    expect(screen.getByText("active")).toBeInTheDocument();
  });

  it("explains active projects with no assigned supervisors", () => {
    const data = bootstrap({ areas: [] });
    data.projects[0].unassignedSupervisorCount = 0;
    render(<ManagerHomeProjects data={data} />);
    expect(screen.getByText(/Supervisor:/)).toHaveTextContent("Supervisor: Belum ditugaskan");
    expect(screen.queryByText(/area belum ada Supervisor/)).not.toBeInTheDocument();
  });
  it("renders home loading/error retry, then pending and complete report states", () => {
    const refetch = vi.fn();
    state.bootstrap = { isLoading: true, isError: false, data: undefined, refetch };
    const view = render(<SiteManagerHomeContent />);
    expect(screen.getByRole("status")).toHaveTextContent("Home data loading");
    state.bootstrap = { isLoading: false, isError: true, error: new Error("offline"), data: undefined, refetch };
    view.rerender(<SiteManagerHomeContent />);
    fireEvent.click(screen.getByRole("button", { name: "Retry home data" }));
    expect(refetch).toHaveBeenCalledOnce();
    state.bootstrap = { isLoading: false, isError: false, data: bootstrap(), refetch };
    view.rerender(<SiteManagerHomeContent />);
    expect(screen.getByText("Ada Laporan yang harus dibuat")).toBeInTheDocument();
    state.bootstrap = { isLoading: false, isError: false, data: bootstrap({ summary: { projectCount: 1, areaCount: 2, hasPendingReports: false } }), refetch };
    view.rerender(<SiteManagerHomeContent />);
    expect(screen.getByText("Tidak ada laporan yang harus dibuat")).toBeInTheDocument();
  });

  it("links all home shortcuts to their respective manager sections", () => {
    render(<ManagerHomeShortcuts />);
    const links = screen.getAllByRole("link");
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      "/fields/site-manager/reports", "/fields/site-manager/reports/new?type=URGENT", "/fields/site-manager/reports?tab=history",
      "/fields/site-manager/supervisor-reports", "/fields/site-manager/finance", "/fields/site-manager/projects",
    ]);
  });

  it("shows empty project guidance and supervisor assignments for active projects", () => {
    const value = bootstrap();
    const view = render(<ManagerHomeProjects data={value} />);
    expect(screen.getByRole("heading", { name: "Proyek Aktif" })).toBeInTheDocument();
    expect(screen.getByText(/Ayu, Bima/)).toBeInTheDocument();
    expect(screen.queryByText("P-01")).not.toBeInTheDocument();
    expect(screen.getByText("1 area belum ada Supervisor")).toBeInTheDocument();
    expect(document.querySelector('a[href="/fields/site-manager/projects/project-1"]')).toBeInTheDocument();
    view.rerender(<ManagerHomeProjects data={bootstrap({ projects: [], areas: [] })} />);
    expect(screen.getByText(/Belum ada proyek aktif/)).toBeInTheDocument();
  });

  it("shows FAQ answers and support contact links", () => {
    render(<ManagerHelp />);
    fireEvent.click(screen.getByRole("button", { name: "Kapan batas kirim Laporan Rutin?" }));
    expect(screen.getByText(/paling lambat Sabtu pukul 18\.00 WIB/)).toBeInTheDocument();
    expect(screen.getByText("Chat WhatsApp Admin").closest("a")).toHaveAttribute("href", "https://wa.me/6281234567890");
    expect(screen.getByText("Telepon Support Office").closest("a")).toHaveAttribute("href", "tel:+6281234567890");
    expect(screen.getByText("Nomor kontak sementara (dummy).")).toBeInTheDocument();
  });

  it("renders account identity fallbacks, profile status, assignment values, and retries", () => {
    const refetch = vi.fn();
    state.user = { name: "  dina   putri ", username: "dina", phone: "" };
    state.bootstrap = { isLoading: false, isError: false, data: bootstrap(), refetch };
    const view = render(<ManagerAccount />);
    expect(screen.getByText("DP")).toBeInTheDocument();
    expect(screen.getByText("dina")).toBeInTheDocument();
    expect(screen.getByText("Belum diisi")).toBeInTheDocument();
    expect(screen.getByText("1 Project · 2 Area")).toBeInTheDocument();
    state.profile = { name: "Rina", username: "rina", phone: "08123", isActive: false };
    view.rerender(<ManagerAccount />);
    expect(screen.getByText("Site Manager · Tidak aktif")).toBeInTheDocument();
    expect(screen.getByText("08123")).toBeInTheDocument();
    state.bootstrap = { isLoading: false, isError: true, error: new Error("offline"), data: undefined, refetch };
    view.rerender(<ManagerAccount />);
    fireEvent.click(screen.getByRole("button", { name: "Retry home data" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
});
