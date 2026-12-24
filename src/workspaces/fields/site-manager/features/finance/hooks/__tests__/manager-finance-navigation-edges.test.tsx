// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerFinancePage } from "../use-manager-finance-page";
const state = vi.hoisted(() => ({ search: "weekStart=2026-12-21", push: vi.fn(), context: vi.fn(), close: vi.fn() }));
const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(state.search), usePathname: () => "/fields/site-manager/finance", useRouter: () => ({ push: state.push }) }));
vi.mock("../manager-finance.hooks", () => ({ useManagerFinanceContext: state.context, useManagerFinance: () => ({ list: {}, summary: {} }), useManagerFinanceSummary: () => ({}) }));
vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({ closeManagerOverlayBeforeNavigation: state.close }));
describe("Manager finance navigation edge cases", () => {
  beforeEach(() => {
    state.search = "weekStart=2026-12-21";
    state.close.mockResolvedValue(undefined);
    state.context.mockReturnValue({ data: { projects: [{ id: "p" }], areas: [{ id: "a", projectId: "p" }] }, isError: false, isLoading: false });
  });
  afterEach(() => { vi.unstubAllGlobals(); if (originalScrollY) Object.defineProperty(window, "scrollY", originalScrollY); });
  it("opens area details and restores the previous page scroll after leaving", async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => { callback(0); return 1; }));
    vi.spyOn(window, "scrollTo").mockImplementation(scrollTo);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 240 });
    const hook = renderHook(() => useManagerFinancePage());
    act(() => hook.result.current.openArea("a"));
    await waitFor(() => expect(state.push).toHaveBeenCalledOnce());
    expect(state.push).toHaveBeenCalledWith(expect.stringContaining("detailAreaId=a"), { scroll: true });
    state.search = "weekStart=2026-12-21&projectId=p&detailAreaId=a";
    hook.rerender();
    expect(hook.result.current.scope.areaId).toBe("a");
    state.search = "weekStart=2026-12-21&projectId=p";
    hook.rerender();
    expect(scrollTo).toHaveBeenCalledWith(0, 240);
  });
  it("does not authorize an area belonging to another project", () => {
    state.search += "&projectId=p&tab=transactions&areaId=foreign";
    const hook = renderHook(() => useManagerFinancePage());
    expect(hook.result.current.valid).toBe(false);
  });
  it("resets an empty project scope without inventing a project id", async () => {
    state.context.mockReturnValue({ data: { projects: [], areas: [] }, isError: false, isLoading: false });
    state.search += "&projectId=removed&detailAreaId=a";
    const hook = renderHook(() => useManagerFinancePage());
    expect(hook.result.current.valid).toBe(false);
    act(() => hook.result.current.reset());
    await waitFor(() => expect(state.push).toHaveBeenCalledOnce());
    const query = new URLSearchParams(state.push.mock.calls[0][0].split("?")[1]);
    expect(query.has("projectId")).toBe(false);
    expect(query.has("detailAreaId")).toBe(false);
    expect(query.get("weekStart")).toBe("2026-12-21");
  });
});
