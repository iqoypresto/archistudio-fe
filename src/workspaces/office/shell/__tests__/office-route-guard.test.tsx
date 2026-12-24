// @vitest-environment jsdom

import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({
  pathname: "/office/dashboard",
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ replace: navigation.replace }),
}));

import { OfficeRouteGuard } from "../OfficeRouteGuard";

describe("OfficeRouteGuard", () => {
  beforeEach(() => {
    navigation.pathname = "/office/dashboard";
    navigation.replace.mockReset();
  });

  it("renders office content when the current role may access the route", () => {
    render(
      <OfficeRouteGuard role="ADMIN">
        <p>Office dashboard</p>
      </OfficeRouteGuard>,
    );

    expect(screen.getByText("Office dashboard")).toBeInTheDocument();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("hides owner-only content and redirects an admin", async () => {
    navigation.pathname = "/office/hr";

    render(
      <OfficeRouteGuard role="ADMIN">
        <p>Private payroll</p>
      </OfficeRouteGuard>,
    );

    expect(screen.queryByText("Private payroll")).not.toBeInTheDocument();
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/office/dashboard"));
  });

  it("hides office content and redirects a field role", async () => {
    render(
      <OfficeRouteGuard role="SUPERVISOR">
        <p>Office dashboard</p>
      </OfficeRouteGuard>,
    );

    expect(screen.queryByText("Office dashboard")).not.toBeInTheDocument();
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/office/dashboard"));
  });
});
