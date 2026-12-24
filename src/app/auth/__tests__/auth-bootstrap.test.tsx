// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { AuthBootstrap } from "../AuthBootstrap";

const harness = vi.hoisted(() => {
  const state = {
    isHydrated: true,
    user: null as { id: string; role: string } | null,
    hydrateFromStorage: vi.fn(),
    setUser: vi.fn(),
    clearSession: vi.fn(),
  };
  const query = {
    isPending: false,
    isSuccess: false,
    isError: false,
    data: undefined as { id: string; role: string } | undefined,
    error: undefined as unknown,
    refetch: vi.fn(),
  };
  return {
    state,
    query,
    router: { replace: vi.fn() },
    queryClient: { cancelQueries: vi.fn() },
    sessionTimedOut: false,
    useMeQuery: vi.fn(() => query),
    useSessionRedirect: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({ useRouter: () => harness.router }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => harness.queryClient }));
vi.mock("@/core/auth/auth.hooks", () => ({ useMeQuery: harness.useMeQuery }));
vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: typeof harness.state) => unknown) => selector(harness.state),
  getDefaultRouteForRole: (role: string) => role === "SITE_MANAGER"
    ? "/fields/site-manager/home"
    : role === "SUPERVISOR"
      ? "/fields/supervisor/home"
      : "/office/dashboard",
}));
vi.mock("@/core/auth/use-session-recovery", () => ({
  useSessionRedirect: harness.useSessionRedirect,
  useSessionWaitLimit: () => harness.sessionTimedOut,
}));
vi.mock("../AuthBootstrapFallback", () => ({
  AuthBootstrapFallback: ({ scope }: { scope: string }) => <div data-testid="auth-bootstrap-fallback">Loading {scope}</div>,
}));
vi.mock("@/shared/components/auth/SessionCheckView", () => ({
  SessionCheckView: ({ failed, onRetry }: { failed?: boolean; onRetry?: () => void }) => (
    <div data-testid={failed ? "session-check-error" : "session-check-pending"}>
      {failed && <button type="button" onClick={onRetry}>Retry session</button>}
    </div>
  ),
}));

const admin = { id: "user-1", role: "ADMIN" };

beforeEach(() => {
  harness.state.isHydrated = true;
  harness.state.user = null;
  harness.state.hydrateFromStorage.mockReset();
  harness.state.setUser.mockReset();
  harness.state.clearSession.mockReset();
  Object.assign(harness.query, {
    isPending: false,
    isSuccess: false,
    isError: false,
    data: undefined,
    error: undefined,
  });
  harness.query.refetch.mockReset().mockResolvedValue({});
  harness.router.replace.mockReset();
  harness.queryClient.cancelQueries.mockReset().mockResolvedValue(undefined);
  harness.sessionTimedOut = false;
  harness.useMeQuery.mockClear();
  harness.useSessionRedirect.mockClear();
});

describe("AuthBootstrap", () => {
  it("hydrates storage and blocks the route while the session is pending", () => {
    harness.state.isHydrated = false;
    harness.query.isPending = true;
    render(<AuthBootstrap scope="office"><p>Office content</p></AuthBootstrap>);

    expect(harness.state.hydrateFromStorage).toHaveBeenCalledOnce();
    expect(harness.useMeQuery).toHaveBeenCalledWith(false, { retryOnMount: undefined });
    expect(screen.getByTestId("auth-bootstrap-fallback")).toHaveTextContent("Loading office");
    expect(screen.queryByText("Office content")).not.toBeInTheDocument();
  });

  it("shows children once the hydrated session and store user agree", () => {
    harness.state.user = admin;
    harness.query.isSuccess = true;
    harness.query.data = admin;

    render(<AuthBootstrap scope="office"><p>Office content</p></AuthBootstrap>);

    expect(screen.getByText("Office content")).toBeInTheDocument();
    expect(harness.state.setUser).toHaveBeenCalledWith(admin);
    expect(harness.useSessionRedirect).toHaveBeenCalledWith(null, harness.router.replace, false);
  });

  it("redirects unauthenticated protected scopes to login and blocks their children", () => {
    render(<AuthBootstrap scope="office"><p>Private content</p></AuthBootstrap>);

    expect(harness.useSessionRedirect).toHaveBeenCalledWith("/login", harness.router.replace, false);
    expect(screen.getByTestId("auth-bootstrap-fallback")).toBeInTheDocument();
    expect(screen.queryByText("Private content")).not.toBeInTheDocument();
  });

  it.each([
    ["office", "SUPERVISOR", "/fields/supervisor/home"],
    ["office", "SITE_MANAGER", "/fields/site-manager/home"],
    ["supervisor", "SITE_MANAGER", "/fields/site-manager/home"],
    ["supervisor", "OWNER", "/office/dashboard"],
    ["site-manager", "SUPERVISOR", "/fields/supervisor/home"],
    ["site-manager", "ADMIN", "/office/dashboard"],
    ["guest", "ADMIN", "/office/dashboard"],
    ["root", "SUPERVISOR", "/fields/supervisor/home"],
  ] as const)("redirects %s scope with %s role to the correct home", (scope, role, target) => {
    const user = { id: `user-${role.toLowerCase()}`, role };
    harness.state.user = user;
    harness.query.isSuccess = true;
    harness.query.data = user;

    render(<AuthBootstrap scope={scope}><p>Scoped content</p></AuthBootstrap>);

    expect(harness.useSessionRedirect).toHaveBeenCalledWith(target, harness.router.replace, scope === "guest" || scope === "root");
    expect(screen.queryByText("Scoped content")).not.toBeInTheDocument();
  });

  it("clears an expired protected session", async () => {
    harness.query.isError = true;
    harness.query.error = new ApiError("UNAUTHENTICATED", "No session", 401);
    render(<AuthBootstrap scope="office"><p>Protected</p></AuthBootstrap>);

    await waitFor(() => expect(harness.state.clearSession).toHaveBeenCalledOnce());
    expect(harness.useSessionRedirect).toHaveBeenCalledWith("/login", harness.router.replace, false);
  });

  it("shows a session-check error for transient global-entry failures and retries the query", async () => {
    harness.query.isError = true;
    harness.query.error = new Error("Network unavailable");
    harness.queryClient.cancelQueries.mockResolvedValue(undefined);
    render(<AuthBootstrap scope="guest"><p>Guest content</p></AuthBootstrap>);

    fireEvent.click(screen.getByRole("button", { name: "Retry session" }));
    await waitFor(() => expect(harness.query.refetch).toHaveBeenCalledOnce());

    expect(screen.getByTestId("session-check-error")).toBeInTheDocument();
    expect(harness.state.hydrateFromStorage).toHaveBeenCalledOnce();
    expect(harness.queryClient.cancelQueries).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.auth.me(), exact: true });
  });

  it("shows the same retry surface when a global session check times out", () => {
    harness.sessionTimedOut = true;
    harness.query.isPending = true;
    render(<AuthBootstrap scope="root"><p>Root content</p></AuthBootstrap>);

    expect(screen.getByTestId("session-check-error")).toBeInTheDocument();
    expect(screen.queryByText("Root content")).not.toBeInTheDocument();
  });
});
