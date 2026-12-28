// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagerLoadingContent, ManagerLoadingCard } from "../ManagerLoadingContent";
import { ManagerLoadingHeader, ManagerLoadingNavigation } from "../ManagerLoadingHeader";
import { ManagerPageLoading } from "../ManagerPageLoading";
import { SiteManagerRouteLoading } from "../SiteManagerRouteLoading";
import { SiteManagerBootstrapSkeleton } from "../SiteManagerBootstrapSkeleton";
import { managerLoadingRoute } from "../manager-loading-route";

const navigation = vi.hoisted(() => ({
  pathname: "/fields/site-manager/home", search: "", suspend: false, promise: new Promise<never>(() => undefined),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => { if (navigation.suspend) throw navigation.promise; return navigation.pathname; },
  useSearchParams: () => { if (navigation.suspend) throw navigation.promise; return new URLSearchParams(navigation.search); },
}));
vi.mock("@/shared/components/ui/skeleton", () => ({ Skeleton: ({ className }: { className?: string }) => <span data-testid="skeleton" className={className} /> }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerUrgentBanner", () => ({ ManagerUrgentBanner: ({ preview }: { preview: boolean }) => <div data-testid="urgent-banner" data-preview={String(preview)} /> }));

describe("manager shell loading surfaces", () => {
  it("renders the announce and silent loading variants and each content skeleton shape", () => {
    const variants = ["control", "home", "finance", "detail", "transactions", "form", "profile", "project-detail", "help", "files", "cards"] as const;
    for (const variant of variants) {
      const { unmount } = render(<ManagerLoadingContent variant={variant} />);
      expect(screen.getByRole("status")).toHaveAttribute("data-manager-skeleton", variant);
      expect(screen.getByText("Memuat data Site Manager…")).toBeInTheDocument();
      unmount();
    }
    const silent = render(<ManagerLoadingContent variant="control" announce={false} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(document.querySelector('[data-manager-skeleton="control"]')).toHaveAttribute("aria-busy", "true");
    silent.unmount();
    const card = render(<ManagerLoadingCard lines={2} />);
    expect(screen.getAllByTestId("skeleton")).toHaveLength(3);
    expect(screen.getAllByTestId("skeleton")[1]).toHaveClass("w-full");
    expect(screen.getAllByTestId("skeleton")[2]).toHaveClass("w-1/2");
    card.unmount();
  });

  it("renders record, form, home, centered, regular, reports, finance-area, and supervisor loading headers", () => {
    const routes = [
      managerLoadingRoute("/fields/site-manager/reports/r1"),
      managerLoadingRoute("/fields/site-manager/reports/new"),
      managerLoadingRoute("/fields/site-manager/home"),
      managerLoadingRoute("/fields/site-manager/account"),
      managerLoadingRoute("/fields/site-manager/projects"),
      managerLoadingRoute("/fields/site-manager/reports"),
      managerLoadingRoute("/fields/site-manager/finance", new URLSearchParams("detailAreaId=area-1")),
      managerLoadingRoute("/fields/site-manager/supervisor-reports"),
    ];
    for (const route of routes) {
      const { unmount } = render(<ManagerLoadingHeader route={route} />);
      expect(document.querySelector("header")).toBeInTheDocument();
      unmount();
    }
    expect(routes[0]?.record).toBe(true);
    const home = render(<ManagerLoadingHeader route={managerLoadingRoute("/fields/site-manager/home")} />);
    expect(screen.getByText("Site Manager")).toBeInTheDocument();
    home.unmount();
    const report = render(<ManagerLoadingHeader route={managerLoadingRoute("/fields/site-manager/reports")} />);
    expect(screen.queryByText("Kewajiban rutin mingguan & arsip laporan SM")).not.toBeInTheDocument();
    expect(report.getByTestId("skeleton")).toHaveClass("rounded-full");
    report.unmount();
    const financeArea = render(<ManagerLoadingHeader route={routes[6]!} />);
    expect(financeArea.container.querySelector("h1")).toHaveTextContent("Detail Area");
    financeArea.unmount();
    const supervisor = render(<ManagerLoadingHeader route={routes[7]!} />);
    expect(document.querySelector(".manager-spv-filters")).toBeInTheDocument();
    supervisor.unmount();
  });

  it("renders loading navigation and active-route markers", () => {
    render(<ManagerLoadingNavigation pathname="/fields/site-manager/reports" />);
    const current = document.querySelector('[aria-current="page"]');
    expect(current).toHaveTextContent("Laporan");
    expect(screen.getAllByText(/^(Beranda|Laporan|Laporan SPV|Keuangan)$/)).toHaveLength(4);
  });

  it("selects all page loading families and file subtypes", () => {
    const routes = [
      managerLoadingRoute("/fields/site-manager/finance"),
      managerLoadingRoute("/fields/site-manager/finance", new URLSearchParams("detailAreaId=a1")),
      managerLoadingRoute("/fields/site-manager/finance", new URLSearchParams("tab=transactions")),
      managerLoadingRoute("/fields/site-manager/supervisor-reports"),
      managerLoadingRoute("/fields/site-manager/reports/r1"),
      managerLoadingRoute("/fields/site-manager/reports/new"),
      managerLoadingRoute("/fields/site-manager/reports", new URLSearchParams("tab=history")),
      managerLoadingRoute("/fields/site-manager/reports"),
      managerLoadingRoute("/fields/site-manager/projects/p1/drawings"),
      managerLoadingRoute("/fields/site-manager/projects/p1/comms"),
      managerLoadingRoute("/fields/site-manager/projects"),
    ];
    for (const route of routes) {
      const view = render(<ManagerPageLoading route={route} />);
      expect(view.container.firstElementChild).toBeInTheDocument();
      view.unmount();
    }
    const routine = render(<ManagerPageLoading route={routes[7]!} />);
    expect(screen.getByTestId("urgent-banner")).toHaveAttribute("data-preview", "true");
    routine.unmount();
    const drawing = render(<ManagerPageLoading route={routes[8]!} />);
    expect(screen.getByRole("heading", { name: "Drawing aktif" })).toBeInTheDocument();
    drawing.unmount();
    const comms = render(<ManagerPageLoading route={routes[9]!} />);
    expect(screen.getByRole("heading", { name: "Dokumen Comms" })).toBeInTheDocument();
    comms.unmount();
  });

  it("renders the resolved route and bootstrap shell skeletons", () => {
    navigation.suspend = false; navigation.pathname = "/fields/site-manager/reports"; navigation.search = "tab=history";
    const route = render(<SiteManagerRouteLoading />);
    expect(route.container.querySelector(".manager-report-hub")).toBeInTheDocument();
    route.unmount();
    navigation.pathname = "/fields/site-manager/home"; navigation.search = "";
    const shell = render(<SiteManagerBootstrapSkeleton />);
    expect(shell.container.querySelector(".manager-workspace")).toBeInTheDocument();
    expect(shell.container.querySelector(".manager-bottom-navigation")).toBeInTheDocument();
    shell.unmount();
    navigation.suspend = true;
    const waiting = render(<SiteManagerRouteLoading />);
    expect(document.querySelector('[role="status"]')).toHaveTextContent("Menyiapkan halaman…");
    waiting.unmount();
    const bootstrapWaiting = render(<SiteManagerBootstrapSkeleton />);
    expect(bootstrapWaiting.container.textContent).toContain("Menyiapkan halaman Site Manager…");
    bootstrapWaiting.unmount();
    navigation.suspend = false;
  });
});
