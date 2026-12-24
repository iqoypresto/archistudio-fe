// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteManagerFinancePage } from "../SiteManagerFinancePage";

const state = vi.hoisted(() => ({ suspend: false, promise: new Promise<never>(() => undefined) }));
vi.mock("../ManagerFinanceContent", () => ({
  ManagerFinanceContent: () => {
    if (state.suspend) throw state.promise;
    return <div data-testid="manager-finance-content">Finance content</div>;
  },
}));
vi.mock("@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading", () => ({
  SiteManagerRouteLoading: () => <div role="status">Finance route loading</div>,
}));

describe("SiteManagerFinancePage", () => {
  it("renders finance content inside the route boundary", () => {
    state.suspend = false;
    render(<SiteManagerFinancePage />);
    expect(screen.getByTestId("manager-finance-content")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows route loading while finance content suspends", () => {
    state.suspend = true;
    render(<SiteManagerFinancePage />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance route loading");
    state.suspend = false;
  });
});
