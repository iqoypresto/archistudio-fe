// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "@/shared/components/ui/sidebar";
import type { OfficeNavGroup } from "../office-nav.config";
import { ProjectNavList } from "../ProjectNavList";

const route = vi.hoisted(() => ({ pathname: "/office/reports/weekly" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, onClick, prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode; prefetch?: boolean }) => {
    void prefetch;
    return <a href={href} {...props} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>;
  },
}));

function useDesktopViewport() {
  Object.defineProperty(window, "scrollTo", { configurable: true, value: vi.fn() });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches: false,
      media: "(max-width: 1023px)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
  document.cookie = "archistudio-office-sidebar=; path=/; max-age=0";
}

const groups: OfficeNavGroup[] = [
  {
    label: "Workspace",
    collapsible: false,
    showLabel: false,
    items: [
      { label: "Dashboard", href: "/office/dashboard", exact: true },
      { label: "Laporan", href: "/office/reports" },
    ],
  },
  {
    label: "Finance",
    collapsible: true,
    items: [{ label: "Pembayaran", href: "/office/hr/freelance/payment" }],
  },
];

describe("ProjectNavList", () => {
  beforeEach(() => {
    route.pathname = "/office/reports/weekly";
    useDesktopViewport();
  });

  it("marks the matching nested route as current and invokes navigation callback", () => {
    const onNavigate = vi.fn();
    render(
      <SidebarProvider>
        <ProjectNavList groups={groups} onNavigate={onNavigate} navLabel="Navigasi utama" />
      </SidebarProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Navigasi utama" });
    const reportLink = within(nav).getByRole("button", { name: "Laporan" });

    expect(reportLink).toHaveAttribute("href", "/office/reports");
    expect(reportLink).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("button", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
    fireEvent.click(reportLink);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("opens and closes an inactive collapsible group", async () => {
    route.pathname = "/office/dashboard";
    render(
      <SidebarProvider>
        <ProjectNavList groups={groups} navLabel="Navigasi utama" />
      </SidebarProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Finance" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Pembayaran" })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByRole("button", { name: "Pembayaran" })).toHaveAttribute("href", "/office/hr/freelance/payment");

    fireEvent.click(toggle);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Pembayaran" })).not.toBeInTheDocument());
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("expands the sidebar and group when a collapsed group button is selected", async () => {
    route.pathname = "/office/dashboard";
    render(
      <SidebarProvider defaultOpen={false}>
        <ProjectNavList groups={[groups[1]]} navLabel="Navigasi ringkas" />
      </SidebarProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Finance" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Pembayaran" })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(await screen.findByRole("button", { name: "Pembayaran" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Navigasi ringkas" })).toBeInTheDocument();
  });
});
