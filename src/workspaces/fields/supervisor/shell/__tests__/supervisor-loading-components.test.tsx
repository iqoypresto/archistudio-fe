// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorLoadingControls } from "../SupervisorLoadingControls";
import { SupervisorPageContent, SupervisorPageHeader, SupervisorPageLayout, SupervisorPageTitle } from "../SupervisorPageLayout";
import { SupervisorRouteLoading } from "../SupervisorRouteLoading";
import { SupervisorWorkspaceFrame } from "../SupervisorWorkspaceFrame";
import { supervisorLoadingRoute } from "../supervisor-loading-route";

const navigation = vi.hoisted(() => ({ back: vi.fn(), pathname: "" }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation, usePathname: () => navigation.pathname }));
vi.mock("../SupervisorMainMenu", () => ({ SupervisorMainMenu: () => <button type="button">Menu test</button> }));
vi.mock("../SupervisorProfileAvatar", () => ({ SupervisorProfileAvatar: () => <span>Avatar test</span> }));

describe("supervisor loading shell", () => {
  beforeEach(() => {
    navigation.back.mockReset();
    navigation.pathname = "";
  });

  it.each([
    ["/fields/supervisor/home", "home", "Beranda", true, false],
    ["/fields/supervisor/reports", "reports", "Laporan Harian", true, true],
    ["/fields/supervisor/history", "history", "Riwayat Laporan", true, false],
    ["/fields/supervisor/projects", "project", "Project", true, true],
    ["/fields/supervisor/projects/PRJ-1", "project-detail", "Detail Project", false, false],
    ["/fields/supervisor/projects/PRJ-1/drawings", "files", "Gambar", false, false],
    ["/fields/supervisor/projects/PRJ-1/comms", "files", "Comms", false, false],
    ["/fields/supervisor/finance", "finance", "Laporan Keuangan", true, false],
    ["/fields/supervisor/finance/new", "expense-form", "Catat Pengeluaran", false, false],
    ["/fields/supervisor/finance/expense-1", "expense-detail", "Detail Pengeluaran", false, false],
    ["/fields/supervisor/reports/new", "form", "Laporan Baru", false, false],
    ["/fields/supervisor/reports/report-1", "detail", "Detail Laporan", false, false],
    ["/fields/supervisor/account", "profile", "Profil Saya", false, false],
    ["/fields/supervisor/help", "static", "Pusat Bantuan", false, false],
    ["/fields/supervisor/unknown", "history", "Detail Project", false, false],
  ] as const)("maps %s to its loading route", (path, variant, title, main, raised) => {
    expect(supervisorLoadingRoute(path)).toMatchObject({ variant, title, main, raised });
  });

  it("renders report, history, files and no-control loading variants", () => {
    const { rerender } = render(<SupervisorLoadingControls variant="reports" />);
    expect(screen.getByRole("heading", { name: /Perlu Diselesaikan/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Segarkan" })).toBeDisabled();

    rerender(<SupervisorLoadingControls variant="history" />);
    expect(screen.getByRole("textbox", { name: "Pencarian sedang disiapkan" })).toHaveAttribute("placeholder", "Cari proyek atau area");
    expect(screen.getByRole("button", { name: "Filter" })).toBeDisabled();

    rerender(<SupervisorLoadingControls variant="files" />);
    expect(screen.getByRole("textbox", { name: "Pencarian sedang disiapkan" })).toHaveAttribute("placeholder", "Cari nama file");
    expect(screen.queryByRole("button", { name: "Filter" })).not.toBeInTheDocument();

    rerender(<SupervisorLoadingControls variant="form" />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("renders page layouts, defaults content overlap and supports raised panels", () => {
    const { rerender, container } = render(<SupervisorPageLayout headerContent="Beranda"><p>Isi</p></SupervisorPageLayout>);
    expect(screen.getByRole("banner", { name: "Navigasi halaman lapangan" })).toHaveTextContent("Beranda");
    expect(screen.getByText("Isi").parentElement).toHaveAttribute("data-overlap", "standard");

    rerender(<SupervisorPageLayout headerContent="Detail"><p>Isi detail</p></SupervisorPageLayout>);
    expect(screen.getByText("Isi detail").parentElement).toHaveAttribute("data-overlap", "standard");
    const raised = render(<SupervisorPageContent overlap="extra-raised">Naik</SupervisorPageContent>);
    expect(raised.container.firstElementChild).toHaveAttribute("data-overlap", "extra-raised");
    expect(container.querySelector("header")).toBeInTheDocument();
    const raisedLayout = render(<SupervisorPageLayout headerContent="Proyek" overlap="raised">Panel</SupervisorPageLayout>);
    expect(raisedLayout.container.querySelector("[data-overlap='raised']")).toBeInTheDocument();
  });

  it("renders main and child header modes with account preview and back navigation", () => {
    const { rerender } = render(<SupervisorPageHeader showAccount={false}><SupervisorPageTitle>Beranda</SupervisorPageTitle></SupervisorPageHeader>);
    expect(screen.getByRole("heading", { level: 1, name: "Beranda" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Menu test" })).not.toBeInTheDocument();

    rerender(<SupervisorPageHeader><span>Beranda dengan menu</span></SupervisorPageHeader>);
    expect(screen.getByRole("button", { name: "Menu test" })).toBeInTheDocument();

    rerender(<SupervisorPageHeader preview><span>Beranda pratinjau</span></SupervisorPageHeader>);
    expect(screen.getByText("Avatar test")).toBeInTheDocument();

    rerender(<SupervisorPageHeader variant="child" preview showAccount prominentTitle><span>Pratinjau</span></SupervisorPageHeader>);
    expect(screen.getByRole("heading", { level: 1, name: "Pratinjau" })).toBeInTheDocument();
    expect(screen.getByText("Avatar test")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kembali" })).not.toBeInTheDocument();

    rerender(<SupervisorPageHeader variant="child" showAccount><span>Detail dengan menu</span></SupervisorPageHeader>);
    expect(screen.getByRole("button", { name: "Menu test" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Detail dengan menu" })).toBeInTheDocument();

    rerender(<SupervisorPageHeader variant="child" showAccount={false}><span>Detail biasa</span></SupervisorPageHeader>);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(navigation.back).toHaveBeenCalledOnce();
  });

  it("wraps workspace content according to main, project and form route layout", () => {
    const main = render(<SupervisorWorkspaceFrame route={supervisorLoadingRoute("/fields/supervisor/home")} header={<header>Header</header>} navigation={<nav>Tabs</nav>}><p>Utama</p></SupervisorWorkspaceFrame>);
    expect(main.container.querySelector("main")).toHaveClass("bg-[var(--project-canvas)]", "pb-[calc(6.5rem+env(safe-area-inset-bottom))]");

    const projects = render(<SupervisorWorkspaceFrame route={supervisorLoadingRoute("/fields/supervisor/projects")}><p>Project</p></SupervisorWorkspaceFrame>);
    expect(projects.container.querySelector("main")).toHaveClass("pb-[calc(7rem+env(safe-area-inset-bottom))]");

    const form = render(<SupervisorWorkspaceFrame route={supervisorLoadingRoute("/fields/supervisor/reports/new")}><p>Form</p></SupervisorWorkspaceFrame>);
    expect(form.container.querySelector("main")).toHaveClass("pb-0");
    expect(form.container.querySelector("[data-overlap='extra-raised']")).toBeInTheDocument();

    const detail = render(<SupervisorWorkspaceFrame route={supervisorLoadingRoute("/fields/supervisor/reports/1")}><p>Detail</p></SupervisorWorkspaceFrame>);
    expect(detail.container.querySelector("[data-overlap='standard']")).toBeInTheDocument();
  });

  it("renders route loading shells for home, reports and a child form", () => {
    navigation.pathname = "/fields/supervisor/home";
    const { rerender } = render(<SupervisorRouteLoading />);
    expect(screen.getByRole("banner", { name: "Navigasi halaman lapangan" })).toBeInTheDocument();
    expect(document.querySelector('[data-supervisor-skeleton="home"]')).toBeInTheDocument();
    expect(document.querySelector("[data-overlap='standard']")).toBeInTheDocument();

    navigation.pathname = "/fields/supervisor/reports";
    rerender(<SupervisorRouteLoading />);
    expect(screen.getByRole("heading", { level: 1, name: "Laporan Harian" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Segarkan" })).toBeDisabled();
    expect(document.querySelector('[data-supervisor-skeleton="reports"]')).toBeInTheDocument();
    expect(document.querySelector("[data-overlap='raised']")).toBeInTheDocument();

    navigation.pathname = "/fields/supervisor/reports/new";
    rerender(<SupervisorRouteLoading />);
    expect(screen.queryByRole("banner", { name: "Navigasi halaman lapangan" })).not.toBeInTheDocument();
    expect(document.querySelector('[data-supervisor-skeleton="form"]')).toBeInTheDocument();
  });
});
