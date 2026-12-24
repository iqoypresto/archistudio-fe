// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSupervisorModalBack } from "../use-supervisor-modal-back";

let animationFrames: FrameRequestCallback[] = [];
let originalRects: typeof HTMLElement.prototype.getClientRects;

function flushAnimationFrames() {
  const callbacks = animationFrames;
  animationFrames = [];
  callbacks.forEach((callback) => callback(0));
}

function addVisibleOverlay(withCloseButton = true) {
  const overlay = document.createElement("div");
  overlay.dataset.slot = "dialog-content";
  const close = withCloseButton ? document.createElement("button") : null;
  if (close) {
    close.dataset.slot = "dialog-close";
    overlay.append(close);
  }
  document.body.append(overlay);
  return { overlay, close };
}

function dispatchPopState() {
  const event = new PopStateEvent("popstate", { state: null });
  window.dispatchEvent(event);
  return event;
}

describe("useSupervisorModalBack", () => {
  beforeEach(() => {
    animationFrames = [];
    window.history.replaceState(null, "", "/fields/supervisor/home");
    originalRects = HTMLElement.prototype.getClientRects;
    HTMLElement.prototype.getClientRects = () => ([{} as DOMRect] as unknown as DOMRectList);
    Object.defineProperty(window, "requestAnimationFrame", {
      configurable: true,
      value: vi.fn((callback: FrameRequestCallback) => {
        animationFrames.push(callback);
        return animationFrames.length;
      }),
    });
    Object.defineProperty(window, "cancelAnimationFrame", { configurable: true, value: vi.fn() });
  });

  afterEach(() => {
    document.body.replaceChildren();
    HTMLElement.prototype.getClientRects = originalRects;
    vi.restoreAllMocks();
  });

  it("does not install an overlay history entry on either form route", () => {
    for (const pathname of ["/fields/supervisor/reports/new", "/fields/supervisor/finance/new"]) {
      const beforeLength = window.history.length;
      const { unmount } = renderHook(() => useSupervisorModalBack(pathname));
      addVisibleOverlay();
      flushAnimationFrames();

      expect(window.history.state?.supervisorOverlay).toBeUndefined();
      expect(window.history.length).toBe(beforeLength);
      unmount();
      document.body.replaceChildren();
    }
  });

  it("adds one same-URL entry for a visible overlay and closes the top layer on Back", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { unmount } = renderHook(() => useSupervisorModalBack("/fields/supervisor/home"));
    const { overlay, close } = addVisibleOverlay();
    const closeClick = vi.fn(() => overlay.remove());
    close?.addEventListener("click", closeClick);

    await act(async () => { await Promise.resolve(); });
    act(flushAnimationFrames);
    expect(window.history.state?.supervisorOverlay).toBe(true);

    const otherPopStateListener = vi.fn();
    window.addEventListener("popstate", otherPopStateListener);
    dispatchPopState();

    expect(closeClick).toHaveBeenCalledTimes(1);
    expect(otherPopStateListener).not.toHaveBeenCalled();
    expect(back).not.toHaveBeenCalled();

    unmount();
    window.removeEventListener("popstate", otherPopStateListener);
  });

  it("uses Escape when the active overlay has no close control", async () => {
    renderHook(() => useSupervisorModalBack("/fields/supervisor/home"));
    addVisibleOverlay(false);
    await act(async () => { await Promise.resolve(); });
    act(flushAnimationFrames);

    const keydown = vi.fn();
    document.addEventListener("keydown", keydown);
    dispatchPopState();

    expect(keydown).toHaveBeenCalledTimes(1);
    expect(keydown.mock.calls[0]?.[0]).toMatchObject({ key: "Escape", bubbles: true, cancelable: true });
    document.removeEventListener("keydown", keydown);
  });

  it("removes observers and listeners and releases its owned entry on unmount", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { unmount } = renderHook(() => useSupervisorModalBack("/fields/supervisor/home"));
    addVisibleOverlay();
    await act(async () => { await Promise.resolve(); });
    act(flushAnimationFrames);
    expect(window.history.state?.supervisorOverlay).toBe(true);

    unmount();
    expect(back).toHaveBeenCalledTimes(1);
    const afterUnmount = vi.fn();
    window.addEventListener("popstate", afterUnmount);
    dispatchPopState();
    expect(afterUnmount).toHaveBeenCalledTimes(1);
    window.removeEventListener("popstate", afterUnmount);
  });

  it("does not traverse history on unmount after the URL changes", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { unmount } = renderHook(() => useSupervisorModalBack("/fields/supervisor/home"));
    addVisibleOverlay();
    await act(async () => { await Promise.resolve(); });
    act(flushAnimationFrames);
    expect(window.history.state?.supervisorOverlay).toBe(true);

    window.history.pushState(null, "", "/fields/supervisor/finance");
    unmount();

    expect(back).not.toHaveBeenCalled();
  });

  it("does not claim an overlay entry when the URL changes before the scheduled sync", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { unmount } = renderHook(() => useSupervisorModalBack("/fields/supervisor/home"));
    addVisibleOverlay();
    window.history.pushState(null, "", "/fields/supervisor/finance");

    await act(async () => { await Promise.resolve(); });
    act(flushAnimationFrames);
    expect(window.history.state?.supervisorOverlay).toBeUndefined();

    unmount();
    expect(back).not.toHaveBeenCalled();
  });
});
