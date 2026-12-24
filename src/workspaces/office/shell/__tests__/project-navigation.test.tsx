// @vitest-environment jsdom
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "@/shared/components/ui/sidebar";
import { useSidebarNavStore } from "../sidebar-nav.store";
import { ProjectNavigation } from "../ProjectNavigation";

const route = vi.hoisted(() => ({ pathname: "/office/projects/p-1/comms/in" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, onClick, prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode; prefetch?: boolean }) => {
    void prefetch;
    return <a href={href} {...props} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>;
  },
}));
vi.mock("../ProjectSwitcher", () => ({
  ProjectSwitcher: ({ onNavigate }: { onNavigate?: () => void }) => (
    <button type="button" onClick={onNavigate}>Buka pemilih project</button>
  ),
}));

function useDesktopViewport() {
  Object.defineProperty(window, "scrollTo", { configurable: true, value: vi.fn() });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({ matches: false, media: "(max-width: 1023px)", addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  });
  document.cookie = "archistudio-office-sidebar=; path=/; max-age=0";
}

describe("ProjectNavigation", () => {
  beforeEach(() => {
    route.pathname = "/office/projects/p-1/comms/in";
    useSidebarNavStore.getState().reset();
    useDesktopViewport();
  });

  it("opens the active project section and marks the current project route", () => {
    render(
      <SidebarProvider>
        <ProjectNavigation projectId="p-1" role="OWNER" activeProject={null} />
      </SidebarProvider>,
    );

    expect(screen.getByRole("button", { name: "Project" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Semua Project" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Comms In" })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByText("Pilih project untuk membuka menunya.")).not.toBeInTheDocument();
  });

  it("toggles the section and passes the navigation callback to project controls", async () => {
    const onNavigate = vi.fn();
    render(
      <SidebarProvider>
        <ProjectNavigation projectId="p-1" role="ADMIN" onNavigate={onNavigate} />
      </SidebarProvider>,
    );
    const toggle = screen.getByRole("button", { name: "Project" });
    fireEvent.click(toggle);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "false"));
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Buka pemilih project" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("shows the empty selection prompt without a project ID and expands when the sidebar is collapsed", () => {
    route.pathname = "/office/dashboard";
    render(
      <SidebarProvider defaultOpen={false}>
        <ProjectNavigation role="ADMIN" />
      </SidebarProvider>,
    );
    expect(screen.getByRole("button", { name: "Project" })).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "Project" }));
    expect(screen.getByText("Pilih project untuk membuka menunya.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Project" })).toHaveAttribute("aria-expanded", "true");
  });
});
