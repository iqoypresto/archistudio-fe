// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteManagerBottomNavigation } from "../SiteManagerBottomNavigation";

const route = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

describe("Site Manager bottom navigation", () => {
  beforeEach(() => { route.pathname = "/"; });

  it("marks the Site Manager destination for nested routes and keeps labels accessible", () => {
    route.pathname = "/fields/site-manager/supervisor-reports/report-9";
    render(<SiteManagerBottomNavigation />);
    const navigation = screen.getByRole("navigation", { name: "Navigasi Site Manager" });

    expect(within(navigation).getAllByRole("link")).toHaveLength(4);
    expect(within(navigation).getByRole("link", { name: "Laporan SPV" })).toHaveAttribute("aria-current", "page");
    expect(within(navigation).getByRole("link", { name: "Beranda" })).not.toHaveAttribute("aria-current");
  });
});
