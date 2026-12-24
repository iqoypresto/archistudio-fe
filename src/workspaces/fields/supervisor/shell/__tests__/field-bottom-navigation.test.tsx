// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorBottomNavigation } from "../SupervisorBottomNavigation";

const route = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

describe("field workspace bottom navigation", () => {
  beforeEach(() => { route.pathname = "/"; });

  it("marks the report tab on the new report form and exposes all five destinations", () => {
    route.pathname = "/fields/supervisor/reports/new";
    render(<SupervisorBottomNavigation />);
    const navigation = screen.getByRole("navigation", { name: "Navigasi lapangan" });
    const links = within(navigation).getAllByRole("link");

    expect(links).toHaveLength(5);
    expect(within(navigation).getByRole("link", { name: "Laporan" })).toHaveAttribute("aria-current", "page");
    expect(within(navigation).getByRole("link", { name: "Riwayat" })).not.toHaveAttribute("aria-current");
  });

  it("keeps report detail under history while the report form stays under reports", () => {
    route.pathname = "/fields/supervisor/reports/rpt-42";
    const { rerender } = render(<SupervisorBottomNavigation />);
    expect(screen.getByRole("link", { name: "Riwayat" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Laporan" })).not.toHaveAttribute("aria-current");

    route.pathname = "/fields/supervisor/reports/new";
    rerender(<SupervisorBottomNavigation />);
    expect(screen.getByRole("link", { name: "Laporan" })).toHaveAttribute("aria-current", "page");
  });

  it("renders preview tabs as hidden non-interactive content", () => {
    route.pathname = "/fields/supervisor/projects/project-a/drawings";
    const { container } = render(<SupervisorBottomNavigation preview />);
    const navigation = container.querySelector("nav");

    expect(navigation).toHaveAttribute("aria-hidden", "true");
    expect(navigation?.querySelector("a")).toBeNull();
    expect(within(navigation as HTMLElement).getByText("Project")).toBeInTheDocument();
  });
});
