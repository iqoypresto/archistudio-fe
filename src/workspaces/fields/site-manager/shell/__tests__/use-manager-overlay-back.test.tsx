// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeManagerOverlayBeforeNavigation, useManagerOverlayBack } from "../use-manager-overlay-back";

function dispatchPopState(state: unknown = null) {
  const event = new PopStateEvent("popstate", { state });
  window.dispatchEvent(event);
  return event;
}

describe("useManagerOverlayBack", () => {
  beforeEach(() => window.history.replaceState(null, "", "/fields/site-manager/home"));
  afterEach(() => vi.restoreAllMocks());

  it("adds a same-URL entry while open and waits for Back before navigation continues", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const onClose = vi.fn();
    const { unmount } = renderHook(() => useManagerOverlayBack(true, onClose));
    const entry = window.history.state?.managerOverlay;
    expect(typeof entry).toBe("string");

    let first: Promise<void> | undefined;
    let second: Promise<void> | undefined;
    await act(async () => {
      first = closeManagerOverlayBeforeNavigation();
      second = closeManagerOverlayBeforeNavigation();
      await Promise.resolve();
    });
    expect(first).toBe(second);
    expect(back).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    const downstream = vi.fn();
    window.addEventListener("popstate", downstream);
    dispatchPopState(null);
    await expect(first).resolves.toBeUndefined();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(downstream).not.toHaveBeenCalled();
    await expect(closeManagerOverlayBeforeNavigation()).resolves.toBeUndefined();
    unmount();
    window.removeEventListener("popstate", downstream);
  });

  it("uses the latest close callback and releases a pending wait when the hook unmounts", async () => {
    vi.spyOn(window.history, "back").mockImplementation(() => {});
    const oldClose = vi.fn();
    const latestClose = vi.fn();
    const { rerender, unmount } = renderHook(({ close }) => useManagerOverlayBack(true, close), {
      initialProps: { close: oldClose },
    });
    rerender({ close: latestClose });
    const waiting = closeManagerOverlayBeforeNavigation();
    unmount();

    await expect(waiting).resolves.toBeUndefined();
    dispatchPopState();
    expect(oldClose).not.toHaveBeenCalled();
    expect(latestClose).not.toHaveBeenCalled();
    await expect(closeManagerOverlayBeforeNavigation()).resolves.toBeUndefined();
  });

  it("backs out the owned entry when the overlay closes and does nothing while closed", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { rerender, unmount } = renderHook(({ open }) => useManagerOverlayBack(open, vi.fn()), {
      initialProps: { open: true },
    });
    expect(window.history.state?.managerOverlay).toBeTruthy();

    rerender({ open: false });
    expect(back).toHaveBeenCalledTimes(1);
    await expect(closeManagerOverlayBeforeNavigation()).resolves.toBeUndefined();
    unmount();
  });
});
