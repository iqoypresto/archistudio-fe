// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OfficeNavGroup } from "../office-nav.config";
import { WorkspaceBreadcrumbs } from "../WorkspaceBreadcrumbs";

const route = vi.hoisted(() => ({ pathname: "/office/unknown" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

const groups: OfficeNavGroup[] = [
  {
    label: "Laporan",
    items: [
      { label: "Dashboard", href: "/office/dashboard", exact: true },
      { label: "Laporan Harian", href: "/office/reports" },
      { label: "Project", href: "/office/projects", exact: true },
    ],
  },
];

describe("WorkspaceBreadcrumbs", () => {
  beforeEach(() => { route.pathname = "/office/unknown"; });

  it("shows project hierarchy and resolves the current project navigation item", () => {
    route.pathname = "/office/projects/project-1/drawings";
    render(<WorkspaceBreadcrumbs groups={groups} projectTitle="P-1 · Renovasi" projectHref="/office/projects/project-1" />);

    expect(screen.getByRole("link", { name: "Semua Project" })).toHaveAttribute("href", "/office/projects");
    expect(screen.getByRole("link", { name: "P-1 · Renovasi" })).toHaveAttribute("href", "/office/projects/project-1");
    expect(screen.getByText("Overview & Area")).toHaveAttribute("aria-current", "page");
  });

  it("uses a detail breadcrumb for report and Site Manager report records", () => {
    route.pathname = "/office/reports/report-8";
    const { rerender } = render(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByRole("link", { name: "Laporan Harian" })).toHaveAttribute("href", "/office/reports");
    expect(screen.getByText("Detail Laporan")).toHaveAttribute("aria-current", "page");

    route.pathname = "/office/site-manager-reports/smr-2/";
    rerender(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByRole("link", { name: "Laporan Site Manager" })).toHaveAttribute("href", "/office/site-manager-reports");
    expect(screen.getByText("Detail Laporan")).toHaveAttribute("aria-current", "page");
  });

  it("uses the dashboard as the parent for known sections and project list", () => {
    route.pathname = "/office/reports";
    const { rerender } = render(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/office/dashboard");
    expect(screen.getByText("Laporan Harian")).toHaveAttribute("aria-current", "page");

    route.pathname = "/office/projects";
    rerender(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByText("Project")).not.toHaveAttribute("aria-current");
    expect(screen.getByText("Semua Project")).toHaveAttribute("aria-current", "page");
  });

  it("keeps the dashboard as a single crumb and falls back to Workspace for an unknown route", () => {
    route.pathname = "/office/dashboard";
    const { rerender } = render(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByText("Dashboard")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    route.pathname = "/office/not-in-navigation";
    rerender(<WorkspaceBreadcrumbs groups={groups} />);
    expect(screen.getByText("Workspace")).toHaveAttribute("aria-current", "page");
  });
});
