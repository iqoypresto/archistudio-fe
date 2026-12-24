// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useReportWakeLock } from "../use-report-wake-lock";

type LockStub = {
  sentinel: WakeLockSentinel;
  release: ReturnType<typeof vi.fn>;
  emitRelease: () => void;
};

function makeLock(): LockStub {
  let released = false;
  const handlers: Array<() => void> = [];
  const release = vi.fn(async () => {
    released = true;
    handlers.forEach((handler) => handler());
  });
  const sentinel = {
    get released() { return released; },
    release,
    addEventListener: vi.fn((_type: string, listener: EventListener) => handlers.push(() => listener(new Event("release")))),
  } as unknown as WakeLockSentinel;
  return {
    sentinel,
    release,
    emitRelease: () => {
      released = true;
      handlers.forEach((handler) => handler());
    },
  };
}

const originalWakeLock = Object.getOwnPropertyDescriptor(navigator, "wakeLock");
const originalVisibility = Object.getOwnPropertyDescriptor(document, "visibilityState");
let visibility: DocumentVisibilityState = "visible";
const request = vi.fn();

function installWakeLock(available = true) {
  Object.defineProperty(navigator, "wakeLock", { configurable: true, value: available ? { request } : undefined });
}
function setVisibility(value: DocumentVisibilityState) {
  visibility = value;
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
}

describe("useReportWakeLock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    visibility = "visible";
    setVisibility("visible");
    installWakeLock();
  });
  afterEach(() => {
    if (originalWakeLock) Object.defineProperty(navigator, "wakeLock", originalWakeLock);
    else Reflect.deleteProperty(navigator, "wakeLock");
    if (originalVisibility) Object.defineProperty(document, "visibilityState", originalVisibility);
    else Reflect.deleteProperty(document, "visibilityState");
  });

  it("does not request a lock when inactive or unsupported", () => {
    const lock = makeLock();
    request.mockResolvedValue(lock.sentinel);
    const inactive = renderHook(() => useReportWakeLock(false));
    expect(inactive.result.current).toBe(false);
    expect(request).not.toHaveBeenCalled();
    inactive.unmount();

    installWakeLock(false);
    const unsupported = renderHook(() => useReportWakeLock(true));
    expect(unsupported.result.current).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it("requests a screen lock and clears the active state on its release event", async () => {
    const lock = makeLock();
    request.mockResolvedValue(lock.sentinel);
    const { result } = renderHook(() => useReportWakeLock(true));
    await waitFor(() => expect(result.current).toBe(true));
    expect(request).toHaveBeenCalledWith("screen");

    act(() => lock.emitRelease());
    await waitFor(() => expect(result.current).toBe(false));
  });

  it("releases a lock that resolves after the document becomes hidden", async () => {
    let finishRequest!: (sentinel: WakeLockSentinel) => void;
    request.mockReturnValue(new Promise((resolve) => { finishRequest = resolve; }));
    const lock = makeLock();
    const { result } = renderHook(() => useReportWakeLock(true));
    expect(request).toHaveBeenCalledOnce();

    setVisibility("hidden");
    await act(async () => { finishRequest(lock.sentinel); await Promise.resolve(); });
    await waitFor(() => expect(lock.release).toHaveBeenCalledOnce());
    expect(result.current).toBe(false);
  });

  it("retries acquisition when the document returns to visible", async () => {
    const lock = makeLock();
    request.mockResolvedValue(lock.sentinel);
    setVisibility("hidden");
    const { result } = renderHook(() => useReportWakeLock(true));
    expect(request).not.toHaveBeenCalled();

    setVisibility("visible");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    await waitFor(() => expect(result.current).toBe(true));
    expect(request).toHaveBeenCalledOnce();
  });

  it("keeps the hook inactive when lock request rejects", async () => {
    request.mockRejectedValue(new Error("wake lock denied"));
    const { result } = renderHook(() => useReportWakeLock(true));
    await waitFor(() => expect(request).toHaveBeenCalledWith("screen"));
    expect(result.current).toBe(false);
  });

  it("releases its lock and stops listening on cleanup", async () => {
    const lock = makeLock();
    request.mockResolvedValue(lock.sentinel);
    const { result, unmount } = renderHook(() => useReportWakeLock(true));
    await waitFor(() => expect(result.current).toBe(true));

    unmount();
    await waitFor(() => expect(lock.release).toHaveBeenCalledOnce());
    setVisibility("hidden");
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(request).toHaveBeenCalledOnce();
  });
});
