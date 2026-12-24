// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSupervisorAccountBack } from "../use-supervisor-account-back";

const baseState = { route: "supervisor-home" };
let pushStateSpy: ReturnType<typeof vi.spyOn>;
let backSpy: ReturnType<typeof vi.spyOn>;

function simulatePopstate() {
  window.history.replaceState(baseState, "", window.location.href);
  window.dispatchEvent(new PopStateEvent("popstate", { state: baseState }));
}

describe("useSupervisorAccountBack", () => {
  beforeEach(() => {
    window.history.replaceState(baseState, "", window.location.href);
    pushStateSpy = vi.spyOn(window.history, "pushState");
    backSpy = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(baseState, "", window.location.href);
  });

  it("pushes a dedicated history entry when the account drawer opens", () => {
    const { rerender } = renderHook(({ open }) => useSupervisorAccountBack(open, vi.fn()), { initialProps: { open: false } });
    expect(pushStateSpy).not.toHaveBeenCalled();
    rerender({ open: true });

    expect(pushStateSpy).toHaveBeenCalledOnce();
    expect(pushStateSpy.mock.calls[0]?.[0]).toMatchObject({ route: "supervisor-home", supervisorAccount: expect.any(String) });
    expect(pushStateSpy.mock.calls[0]?.[2]).toBe(window.location.href);
  });

  it("requests history back and settles release when popstate closes the drawer", async () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useSupervisorAccountBack(true, onClose));
    let settled = false;
    let releaseTask!: Promise<void>;
    act(() => {
      releaseTask = result.current();
      void releaseTask.then(() => { settled = true; });
    });

    expect(backSpy).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    expect(settled).toBe(false);
    act(simulatePopstate);
    await waitFor(() => expect(settled).toBe(true));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes when a user popstate is received", () => {
    const onClose = vi.fn();
    renderHook(() => useSupervisorAccountBack(true, onClose));
    expect(pushStateSpy).toHaveBeenCalledOnce();

    act(simulatePopstate);
    expect(onClose).toHaveBeenCalledOnce();
    expect(backSpy).not.toHaveBeenCalled();
  });

  it("backs out of the owned history entry when closed without popstate", () => {
    const onClose = vi.fn();
    const { rerender } = renderHook(({ open }) => useSupervisorAccountBack(open, onClose), { initialProps: { open: true } });
    expect(pushStateSpy).toHaveBeenCalledOnce();

    rerender({ open: false });
    expect(backSpy).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("settles a pending release during cleanup without closing after unmount", async () => {
    const onClose = vi.fn();
    const { result, unmount } = renderHook(() => useSupervisorAccountBack(true, onClose));
    let settled = false;
    let releaseTask!: Promise<void>;
    act(() => {
      releaseTask = result.current();
      void releaseTask.then(() => { settled = true; });
    });
    expect(backSpy).toHaveBeenCalledOnce();
    expect(settled).toBe(false);

    unmount();
    await waitFor(() => expect(settled).toBe(true));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("does not create or release a back entry while initially closed", async () => {
    const { result } = renderHook(() => useSupervisorAccountBack(false, vi.fn()));
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(backSpy).not.toHaveBeenCalled();
    await expect(result.current()).resolves.toBeUndefined();
    expect(backSpy).not.toHaveBeenCalled();
  });
});
