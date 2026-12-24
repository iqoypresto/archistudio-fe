// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useOwnerMaintenance } from "../use-owner-maintenance";
const state = vi.hoisted(() => ({ user: { id: "u", role: "OWNER" } as { id: string; role: string } | null, cleanup: vi.fn() }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (v: unknown) => unknown) => select({ user: state.user }) }));
vi.mock("../../api/owner-maintenance.api", () => ({ ownerMaintenanceApi: { cleanup: state.cleanup } }));
describe("Owner maintenance lifecycle", () => {
  let frame: FrameRequestCallback;
  const cancel = vi.fn();
  beforeEach(() => {
    state.user = { id: "u", role: "OWNER" }; state.cleanup.mockResolvedValue(undefined);
    frame = () => {};
    vi.stubGlobal("requestAnimationFrame", vi.fn((cb: FrameRequestCallback) => { frame = cb; return 7; }));
    vi.stubGlobal("cancelAnimationFrame", cancel);
  });
  afterEach(() => vi.unstubAllGlobals());
  it("waits until ready, starts cleanup and aborts on unmount", async () => {
    const hook = renderHook(({ ready }) => useOwnerMaintenance(ready), { initialProps: { ready: false } });
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    hook.rerender({ ready: true });
    await act(async () => frame(0));
    expect(state.cleanup).toHaveBeenCalledWith(expect.any(AbortSignal));
    const signal = state.cleanup.mock.calls[0][0] as AbortSignal;
    expect(signal.aborted).toBe(false);
    hook.unmount();
    expect(signal.aborted).toBe(true);
    expect(cancel).toHaveBeenCalledWith(7);
  });
  it.each([null, { id: "", role: "OWNER" }, { id: "u", role: "ADMIN" }])("does not start for unauthorized identity %j", (user) => {
    state.user = user;
    renderHook(() => useOwnerMaintenance(true));
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(state.cleanup).not.toHaveBeenCalled();
  });
  it("contains cleanup errors without breaking the dashboard", async () => {
    state.cleanup.mockRejectedValue(new Error("unavailable"));
    renderHook(() => useOwnerMaintenance(true));
    await act(async () => { frame(0); await Promise.resolve(); });
    expect(state.cleanup).toHaveBeenCalledOnce();
  });
});
