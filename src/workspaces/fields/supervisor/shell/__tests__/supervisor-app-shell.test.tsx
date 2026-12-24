// @vitest-environment jsdom
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupervisorAppShell } from "../SupervisorAppShell";
const state = vi.hoisted(() => ({ pathname: "/fields/supervisor/home", back: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => state.pathname }));
vi.mock("../../hooks/use-supervisor-modal-back", () => ({ useSupervisorModalBack: state.back }));
vi.mock("../SupervisorWorkspaceFrame", () => ({ SupervisorWorkspaceFrame: ({ children, header, navigation }: { children: ReactNode; header: ReactNode; navigation: ReactNode }) => <main>{header}{children}{navigation}</main> }));
vi.mock("../SupervisorPageLayout", () => ({ SupervisorPageHeader: ({ children }: { children: ReactNode }) => <header>{children}</header> }));
vi.mock("../SupervisorBottomNavigation", () => ({ SupervisorBottomNavigation: () => <nav aria-label="Supervisor navigation" /> }));
describe("Supervisor application shell", () => {
  it.each(["/fields/supervisor/home", "/fields/supervisor/reports", "/fields/supervisor/finance", "/fields/supervisor/projects"])("renders main route %s with navigation", pathname => {
    state.pathname = pathname; render(<SupervisorAppShell><p>Page content</p></SupervisorAppShell>);
    expect(screen.getByText("Page content")).toBeVisible(); expect(screen.getByRole("navigation")).toBeVisible();
    expect(state.back).toHaveBeenCalledWith(pathname);
  });
  it.each(["/fields/supervisor/reports/new", "/fields/supervisor/reports/report-id", "/fields/supervisor/projects/project-id"])("renders child route %s with its route header", pathname => {
    state.pathname = pathname;
    const view = render(<SupervisorAppShell><p>Child content</p></SupervisorAppShell>);
    expect(view.container.querySelector("header")).not.toBeNull(); expect(screen.getByText("Child content")).toBeVisible();
  });
});
