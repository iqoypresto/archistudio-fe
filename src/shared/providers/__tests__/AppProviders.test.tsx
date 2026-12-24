// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "../AppProviders";

type AuthState = { user: { id: string } | null };
const mocks = vi.hoisted(() => ({
  currentUserId: null as string | null,
  subscriber: undefined as ((state: AuthState) => void) | undefined,
  logout: undefined as (() => void) | undefined,
  subscribe: vi.fn(),
  clearSession: vi.fn(),
  registerCleanup: vi.fn(),
  unregister: vi.fn(),
  unsubscribe: vi.fn(),
  unlisten: vi.fn(),
  listenForLogout: vi.fn(),
  configureHttpAuthAdapter: vi.fn(),
  resetObservedSession: vi.fn(),
}));

vi.mock("@/core/auth/auth-lifecycle", () => ({ listenForLogout: mocks.listenForLogout }));
vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: {
    getState: () => ({
      user: mocks.currentUserId ? { id: mocks.currentUserId } : null,
      clearSession: mocks.clearSession,
    }),
    subscribe: mocks.subscribe,
  },
  registerAuthSessionCleanup: mocks.registerCleanup,
}));
vi.mock("@/core/api/http-client", () => ({ configureHttpAuthAdapter: mocks.configureHttpAuthAdapter }));
vi.mock("@/core/auth/query-session-cleanup", () => ({ resetObservedSession: mocks.resetObservedSession }));
vi.mock("@/shared/components/ui/sonner", () => ({ Toaster: () => <div data-testid="toaster" /> }));

describe("AppProviders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.currentUserId = null;
    mocks.subscriber = undefined;
    mocks.logout = undefined;
    mocks.registerCleanup.mockReturnValue(mocks.unregister);
    mocks.listenForLogout.mockImplementation((listener: () => void) => {
      mocks.logout = listener;
      return mocks.unlisten;
    });
    mocks.subscribe.mockImplementation((listener: (state: AuthState) => void) => {
      mocks.subscriber = listener;
      return mocks.unsubscribe;
    });
  });

  it("provides children, configures auth lifecycle, resets observed sessions, and cleans subscriptions", () => {
    const view = render(<AppProviders><p>Workspace content</p></AppProviders>);

    expect(screen.getByText("Workspace content")).toBeInTheDocument();
    expect(screen.getByTestId("toaster")).toBeInTheDocument();
    expect(mocks.configureHttpAuthAdapter).toHaveBeenCalledWith({ clearSession: expect.any(Function) });
    expect(mocks.registerCleanup).toHaveBeenCalledWith(expect.any(Function));

    const adapter = mocks.configureHttpAuthAdapter.mock.calls[0]?.[0] as { clearSession: () => void };
    adapter.clearSession();
    expect(mocks.clearSession).toHaveBeenCalledWith();
    mocks.logout?.();
    expect(mocks.clearSession).toHaveBeenCalledWith(false);

    mocks.subscriber?.({ user: null });
    mocks.subscriber?.({ user: { id: "user-1" } });
    mocks.subscriber?.({ user: { id: "user-1" } });
    mocks.subscriber?.({ user: { id: "user-2" } });
    mocks.subscriber?.({ user: null });
    expect(mocks.resetObservedSession).toHaveBeenCalledTimes(2);

    view.unmount();
    expect(mocks.unlisten).toHaveBeenCalledOnce();
    expect(mocks.unregister).toHaveBeenCalledOnce();
    expect(mocks.unsubscribe).toHaveBeenCalledOnce();
    expect(mocks.configureHttpAuthAdapter).toHaveBeenLastCalledWith(null);
  });
});
