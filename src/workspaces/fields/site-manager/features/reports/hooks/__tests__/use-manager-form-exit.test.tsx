// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerFormExit } from "../use-manager-form-exit";

function dispatchPopState(state: unknown = null) {
  const event = new PopStateEvent("popstate", { state });
  window.dispatchEvent(event);
  return event;
}

describe("useManagerFormExit", () => {
  beforeEach(() => window.history.replaceState(null, "", "/fields/site-manager/reports/new"));
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("installs a guard, restores the entry on Back, then requests form exit", () => {
    const forward = vi.spyOn(window.history, "forward").mockImplementation(() => {});
    const requestExit = vi.fn();
    const { unmount } = renderHook(() => useManagerFormExit(true, requestExit));
    const url = window.location.href;
    expect(window.history.state?.managerFormGuard).toBe(url);

    const downstream = vi.fn();
    window.addEventListener("popstate", downstream);
    dispatchPopState({ managerFormGuard: url });
    expect(downstream).toHaveBeenCalledTimes(1);
    expect(forward).not.toHaveBeenCalled();
    downstream.mockClear();

    dispatchPopState(null);
    expect(forward).toHaveBeenCalledTimes(1);
    expect(requestExit).not.toHaveBeenCalled();

    dispatchPopState(null);
    expect(requestExit).toHaveBeenCalledTimes(1);
    expect(downstream).not.toHaveBeenCalled();

    unmount();
    window.removeEventListener("popstate", downstream);
  });

  it("allows Back while a non-transfer dialog is open, but guards the transfer dialog", () => {
    const forward = vi.spyOn(window.history, "forward").mockImplementation(() => {});
    const requestExit = vi.fn();
    const { unmount } = renderHook(() => useManagerFormExit(true, requestExit));
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    document.body.append(dialog);

    const dialogBubble = vi.fn();
    window.addEventListener("popstate", dialogBubble);
    dispatchPopState(null);
    expect(forward).not.toHaveBeenCalled();
    expect(dialogBubble).toHaveBeenCalledTimes(1);

    dialog.classList.add("manager-report-transfer");
    dialogBubble.mockClear();
    dispatchPopState(null);
    expect(forward).toHaveBeenCalledTimes(1);
    expect(dialogBubble).not.toHaveBeenCalled();
    expect(requestExit).not.toHaveBeenCalled();
    unmount();
    window.removeEventListener("popstate", dialogBubble);
  });

  it("warns before unload until release backs out its guard entry", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useManagerFormExit(true, vi.fn()));
    const warning = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(warning);
    expect(warning.defaultPrevented).toBe(true);

    let released: Promise<void> | undefined;
    await act(async () => {
      released = result.current.release();
      await Promise.resolve();
    });
    expect(back).toHaveBeenCalledTimes(1);

    dispatchPopState(null);
    await expect(released).resolves.toBeUndefined();

    const warningAfterRelease = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
    window.dispatchEvent(warningAfterRelease);
    expect(warningAfterRelease.defaultPrevented).toBe(false);
    unmount();
  });

  it("has no guard when disabled and removes listeners on cleanup", async () => {
    const forward = vi.spyOn(window.history, "forward").mockImplementation(() => {});
    const requestExit = vi.fn();
    const { result, unmount } = renderHook(() => useManagerFormExit(false, requestExit));
    expect(window.history.state?.managerFormGuard).toBeUndefined();
    await expect(result.current.release()).resolves.toBeUndefined();

    const downstream = vi.fn();
    window.addEventListener("popstate", downstream);
    dispatchPopState(null);
    expect(downstream).toHaveBeenCalledTimes(1);
    expect(forward).not.toHaveBeenCalled();
    expect(requestExit).not.toHaveBeenCalled();
    unmount();
    window.removeEventListener("popstate", downstream);
  });

  it("settles a pending release and removes its popstate listener on unmount", async () => {
    vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useManagerFormExit(true, vi.fn()));
    const pendingRelease = result.current.release();
    const downstream = vi.fn();
    window.addEventListener("popstate", downstream);

    unmount();
    await expect(pendingRelease).resolves.toBeUndefined();
    dispatchPopState(null);
    expect(downstream).toHaveBeenCalledTimes(1);
    window.removeEventListener("popstate", downstream);
  });
});
