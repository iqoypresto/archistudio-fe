// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerFinancePage } from "../use-manager-finance-page";

const mocks = vi.hoisted(() => ({
  search: "",
  push: vi.fn(),
  closeOverlay: vi.fn(),
  context: vi.fn(),
  finance: vi.fn(),
  financeSummary: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mocks.search),
  usePathname: () => "/fields/site-manager/finance",
  useRouter: () => ({ push: mocks.push }),
}));
vi.mock("@/workspaces/fields/site-manager/features/finance/hooks/manager-finance.hooks", () => ({
  useManagerFinanceContext: mocks.context,
  useManagerFinance: mocks.finance,
  useManagerFinanceSummary: mocks.financeSummary,
}));
vi.mock("@/workspaces/fields/site-manager/shell/use-manager-overlay-back", () => ({ closeManagerOverlayBeforeNavigation: mocks.closeOverlay }));
vi.mock("@/shared/lib/formatters", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/shared/lib/formatters")>(),
  getTodayInJakarta: () => "2026-12-23",
}));

const contextData = {
  projects: [{ id: "project-1", code: "P-1", name: "Project One" }, { id: "project-2", code: "P-2", name: "Project Two" }],
  areas: [{ id: "area-1", code: "A-1", name: "Area One", projectId: "project-1" }, { id: "area-2", code: "A-2", name: "Area Two", projectId: "project-2" }],
};

describe("useManagerFinancePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search = "";
    mocks.closeOverlay.mockResolvedValue(undefined);
    mocks.context.mockReturnValue({ data: contextData, isLoading: false, isError: false, error: undefined, isFetching: false });
    mocks.finance.mockReturnValue({ list: { data: undefined, isLoading: false, isError: false }, summary: { data: undefined, isLoading: false, isError: false } });
    mocks.financeSummary.mockReturnValue({ data: undefined, isLoading: false, isError: false });
  });

  it("uses the current Jakarta week and first project by default", () => {
    const { result } = renderHook(() => useManagerFinancePage());
    expect(result.current).toMatchObject({ validWeek: true, tab: "summary", page: 1, sortBy: "newest", valid: true });
    expect(result.current.scope).toEqual({ projectId: "project-1", weekStart: "2026-12-21", areaId: undefined, category: undefined, page: 1, sortBy: "newest" });
    expect(mocks.finance).toHaveBeenCalledWith(result.current.scope, true, false);
    expect(mocks.financeSummary).toHaveBeenCalledWith({ projectId: "project-1", weekStart: "2026-12-21", page: 1 }, true);
  });

  it("reads valid project, week, category, sort, tab, area, and page filters", () => {
    mocks.search = "projectId=project-2&weekStart=2026-12-28&tab=transactions&areaId=area-2&category=MEAL&page=3&sortBy=highest";
    const { result } = renderHook(() => useManagerFinancePage());
    expect(result.current).toMatchObject({ tab: "transactions", areaId: "area-2", category: "MEAL", page: 3, sortBy: "highest", valid: true });
    expect(result.current.scope).toEqual({ projectId: "project-2", weekStart: "2026-12-28", areaId: "area-2", category: "MEAL", page: 3, sortBy: "highest" });
    expect(mocks.finance).toHaveBeenCalledWith(result.current.scope, true, true);
  });

  it("normalizes invalid week, page, sort, and category parameters", () => {
    mocks.search = "projectId=project-1&weekStart=2026-12-23&page=-2&sortBy=invalid&category=NOPE";
    const { result } = renderHook(() => useManagerFinancePage());
    expect(result.current).toMatchObject({ validWeek: false, page: 1, sortBy: "newest", category: undefined, valid: false });
    expect(mocks.finance).toHaveBeenCalledWith(expect.objectContaining({ weekStart: "2026-12-21", page: 1, sortBy: "newest" }), false, false);
  });

  it("clears dependent filters on project/week changes, resets to defaults, and shifts weeks", async () => {
    mocks.search = "projectId=project-2&weekStart=2026-12-28&tab=transactions&areaId=area-2&detailAreaId=area-2&category=MEAL&sortBy=oldest&page=4&keep=yes";
    const { result } = renderHook(() => useManagerFinancePage());

    act(() => result.current.change({ projectId: "project-1", weekStart: "2027-01-04" }, true));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledTimes(1));
    let params = new URLSearchParams(mocks.push.mock.calls[0]?.[0].split("?")[1]);
    expect(params.get("projectId")).toBe("project-1");
    expect(params.get("weekStart")).toBe("2027-01-04");
    expect(params.has("page")).toBe(false);
    expect(params.has("areaId")).toBe(false);
    expect(params.has("detailAreaId")).toBe(false);
    expect(params.has("category")).toBe(false);
    expect(params.has("sortBy")).toBe(false);
    expect(params.get("keep")).toBe("yes");
    expect(mocks.push.mock.calls[0]?.[1]).toEqual({ scroll: true });

    mocks.push.mockClear();
    act(() => result.current.shift(7));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledOnce());
    params = new URLSearchParams(mocks.push.mock.calls[0]?.[0].split("?")[1]);
    expect(params.get("weekStart")).toBe("2027-01-04");

    mocks.push.mockClear();
    act(() => result.current.reset());
    await waitFor(() => expect(mocks.push).toHaveBeenCalledOnce());
    params = new URLSearchParams(mocks.push.mock.calls[0]?.[0].split("?")[1]);
    expect(params.get("projectId")).toBe("project-1");
    expect(params.get("weekStart")).toBe("2026-12-28");
    expect(params.has("areaId")).toBe(false);
    expect(params.has("page")).toBe(false);
  });

  it("builds page URLs and navigates to the selected page", () => {
    mocks.search = "projectId=project-2&weekStart=2026-12-28&tab=transactions&page=2&sortBy=oldest";
    const { result } = renderHook(() => useManagerFinancePage());
    expect(result.current.pageHref(5)).toBe("/fields/site-manager/finance?projectId=project-2&weekStart=2026-12-28&tab=transactions&page=5&sortBy=oldest");
    act(() => result.current.onPage(5));
    expect(mocks.push).toHaveBeenCalledWith(result.current.pageHref(5), { scroll: true });
  });

  it("disables finance queries while context loads or fails and preserves list query states", () => {
    mocks.context.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: undefined, isFetching: true });
    mocks.finance.mockReturnValue({ list: { data: undefined, isLoading: true, isError: false }, summary: { data: undefined, isLoading: true, isError: false } });
    const loading = renderHook(() => useManagerFinancePage());
    expect(loading.result.current.valid).toBe(false);
    expect(mocks.finance).toHaveBeenCalledWith(expect.any(Object), false, false);
    expect(loading.result.current.list).toMatchObject({ isLoading: true, isError: false });
    loading.unmount();

    mocks.finance.mockReturnValue({ list: { data: undefined, isLoading: false, isError: true, error: new Error("list failed") }, summary: { data: undefined, isLoading: false, isError: true } });
    mocks.context.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error("context failed"), isFetching: false });
    const failed = renderHook(() => useManagerFinancePage());
    expect(failed.result.current.valid).toBe(false);
    expect(mocks.finance).toHaveBeenCalledWith(expect.any(Object), false, false);
    expect(failed.result.current.list).toMatchObject({ isLoading: false, isError: true, error: expect.any(Error) });
  });
});
