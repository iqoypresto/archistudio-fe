// @vitest-environment jsdom

import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SupervisorHomeBootstrapSkeleton } from "../SupervisorHomeBootstrapSkeleton";

const route = vi.hoisted(() => ({ pathname: "/fields/supervisor/home" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));
vi.mock("../../../../shell/SupervisorRouteLoading", () => ({ SupervisorRouteLoading: () => <p>Isi skeleton rute</p> }));
vi.mock("../../../../shell/SupervisorWorkspaceFrame", () => ({
  SupervisorWorkspaceFrame: ({ route: routeData, header, navigation, children }: { route: { main: boolean; form: boolean; showAccount: boolean }; header?: ReactNode; navigation?: ReactNode; children: ReactNode }) => (
    <div data-testid="workspace-frame" data-main={routeData.main} data-form={routeData.form} data-account={routeData.showAccount}>
      {header}<main>{children}</main>{navigation}
    </div>
  ),
}));
vi.mock("../../../../shell/SupervisorPageLayout", () => ({
  SupervisorPageHeader: ({ children, showAccount, variant, prominentTitle, preview }: { children: ReactNode; showAccount: boolean; variant: string; prominentTitle: boolean; preview: boolean }) => (
    <header data-testid="child-header" data-account={showAccount} data-variant={variant} data-prominent={prominentTitle} data-preview={preview}>{children}</header>
  ),
}));
vi.mock("../../../../shell/SupervisorBottomNavigation", () => ({ SupervisorBottomNavigation: ({ preview }: { preview: boolean }) => <nav data-testid="bottom-navigation" data-preview={preview}>Tabs</nav> }));

describe("SupervisorHomeBootstrapSkeleton", () => {
  beforeEach(() => { route.pathname = "/fields/supervisor/home"; });

  it("keeps the main home preview inside the hidden shell and shows navigation", () => {
    const { container } = render(<SupervisorHomeBootstrapSkeleton />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("workspace-frame")).toHaveAttribute("data-main", "true");
    expect(screen.getByText("Isi skeleton rute")).toBeInTheDocument();
    expect(screen.getByTestId("bottom-navigation")).toHaveAttribute("data-preview", "true");
    expect(screen.queryByTestId("child-header")).not.toBeInTheDocument();
  });

  it.each([
    ["/fields/supervisor/reports/new", "Laporan Baru", "true", "false"],
    ["/fields/supervisor/projects/project-1", "Detail Project", "false", "false"],
  ])("builds child preview for %s", (pathname, title, prominent, account) => {
    route.pathname = pathname;
    render(<SupervisorHomeBootstrapSkeleton />);

    expect(screen.getByTestId("child-header")).toHaveAttribute("data-preview", "true");
    expect(screen.getByTestId("child-header")).toHaveAttribute("data-prominent", prominent);
    expect(screen.getByTestId("child-header")).toHaveAttribute("data-account", account);
    expect(screen.getByTestId("child-header")).toHaveTextContent(title);
    expect(screen.queryByTestId("bottom-navigation")).not.toBeInTheDocument();
  });
});
