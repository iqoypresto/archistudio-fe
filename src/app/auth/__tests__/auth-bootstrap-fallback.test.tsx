// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuthBootstrapFallback } from "../AuthBootstrapFallback";

vi.mock("@/shared/components/auth/SessionCheckView", () => ({
  SessionCheckView: () => <div data-testid="session-check">Session pending</div>,
}));
vi.mock("@/workspaces/fields/supervisor/features/home/components/SupervisorHomeBootstrapSkeleton", () => ({
  SupervisorHomeBootstrapSkeleton: () => <div data-testid="supervisor-bootstrap">Supervisor shell</div>,
}));
vi.mock("@/workspaces/fields/site-manager/shell/SiteManagerBootstrapSkeleton", () => ({
  SiteManagerBootstrapSkeleton: () => <div data-testid="manager-bootstrap">Manager shell</div>,
}));

describe("AuthBootstrapFallback", () => {
  it.each(["root", "guest"] as const)("uses the role-neutral session check for %s scope", (scope) => {
    render(<AuthBootstrapFallback scope={scope} />);
    expect(screen.getByTestId("session-check")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders the office app skeleton with an accessible busy announcement", () => {
    const { container } = render(<AuthBootstrapFallback scope="office" />);
    const status = screen.getByRole("status");

    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveClass("auth-bootstrap-fallback");
    expect(screen.getByText("Menyiapkan aplikasi...")).toHaveClass("sr-only");
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(10);
  });

  it("uses the supervisor-specific fallback and scope class", () => {
    render(<AuthBootstrapFallback scope="supervisor" />);
    expect(screen.getByRole("status")).toHaveClass("supervisor-auth-loading");
    expect(screen.getByTestId("supervisor-bootstrap")).toBeInTheDocument();
  });

  it("uses the site-manager-specific fallback and scope class", () => {
    render(<AuthBootstrapFallback scope="site-manager" />);
    expect(screen.getByRole("status")).toHaveClass("manager-auth-loading");
    expect(screen.getByTestId("manager-bootstrap")).toBeInTheDocument();
  });
});
