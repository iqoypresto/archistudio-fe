// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SESSION_REDIRECT_LIMIT_MS,
  SESSION_WAIT_LIMIT_MS,
  useSessionRedirect,
  useSessionWaitLimit,
} from "../use-session-recovery";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("useSessionWaitLimit", () => {
  it("expires only the current waiting attempt after its limit", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ waiting, attempt }) => useSessionWaitLimit(waiting, attempt),
      { initialProps: { waiting: false, attempt: 1 } },
    );
    expect(result.current).toBe(false);

    rerender({ waiting: true, attempt: 1 });
    act(() => vi.advanceTimersByTime(SESSION_WAIT_LIMIT_MS - 1));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);

    rerender({ waiting: true, attempt: 2 });
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(SESSION_WAIT_LIMIT_MS));
    expect(result.current).toBe(true);
  });

  it("clears its timer when waiting stops", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ waiting }) => useSessionWaitLimit(waiting, 7),
      { initialProps: { waiting: true } },
    );

    act(() => vi.advanceTimersByTime(SESSION_WAIT_LIMIT_MS - 1));
    rerender({ waiting: false });
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(false);
  });
});

describe("useSessionRedirect", () => {
  it("does nothing without a target and immediately calls the SPA replacement when a target exists", () => {
    const replace = vi.fn();
    const { rerender } = renderHook(
      ({ target, recover }) => useSessionRedirect(target, replace, recover),
      { initialProps: { target: null as string | null, recover: true } },
    );
    expect(replace).not.toHaveBeenCalled();

    rerender({ target: "/projects", recover: false });
    expect(replace).toHaveBeenCalledExactlyOnceWith("/projects");
  });

  it("uses the location fallback after the redirect limit if the route is still stale", () => {
    vi.useFakeTimers();
    const replace = vi.fn();
    const locationReplace = vi.fn();
    const currentWindow = window;
    vi.stubGlobal("window", {
      location: { pathname: "/old-route", replace: locationReplace },
      setTimeout: currentWindow.setTimeout.bind(currentWindow),
      clearTimeout: currentWindow.clearTimeout.bind(currentWindow),
    });

    const hook = renderHook(() => useSessionRedirect("/projects", replace, true));
    expect(replace).toHaveBeenCalledWith("/projects");
    act(() => vi.advanceTimersByTime(SESSION_REDIRECT_LIMIT_MS));
    expect(locationReplace).toHaveBeenCalledExactlyOnceWith("/projects");
    hook.unmount();
  });

  it("skips the location fallback when the SPA already reached its target", () => {
    vi.useFakeTimers();
    const locationReplace = vi.fn();
    const currentWindow = window;
    vi.stubGlobal("window", {
      location: { pathname: "/projects", replace: locationReplace },
      setTimeout: currentWindow.setTimeout.bind(currentWindow),
      clearTimeout: currentWindow.clearTimeout.bind(currentWindow),
    });

    const hook = renderHook(() => useSessionRedirect("/projects", vi.fn(), true));
    act(() => vi.advanceTimersByTime(SESSION_REDIRECT_LIMIT_MS));
    expect(locationReplace).not.toHaveBeenCalled();
    hook.unmount();
  });
});
