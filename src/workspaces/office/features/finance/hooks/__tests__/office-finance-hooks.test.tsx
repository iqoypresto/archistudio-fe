// @vitest-environment jsdom
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useFinanceProjectsQuery, useOfficeExpenseListQuery, useOfficeExpenseSummaryQuery } from "../office-finance.hooks";
const state = vi.hoisted(() => ({ projects: { data: undefined as { data: { id: string; code: string; name: string; status: string }[] } | undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() }, list: vi.fn(), summary: vi.fn() }));
vi.mock("../../../projects/hooks/project.hooks", () => ({ useProjectsQuery: () => state.projects }));
vi.mock("../../api/office-finance.api", () => ({ officeFinanceApi: { list: state.list, summary: state.summary } }));
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return { client, wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}
describe("Office finance data hooks", () => {
  it("sorts operational projects first and preserves cached data during refresh errors", () => {
    Object.assign(state.projects, { data: undefined, isLoading: true, isError: false });
    const hook = renderHook(() => useFinanceProjectsQuery());
    expect(hook.result.current.projects).toEqual([]);
    expect(hook.result.current.isLoading).toBe(true);
    Object.assign(state.projects, { isLoading: false, isError: true }); hook.rerender();
    expect(hook.result.current.isError).toBe(true);
    const item = (id: string, status: string) => ({ id, code: id, name: id, status });
    state.projects.data = { data: [item("archived", "ARSIP"), item("completed", "SELESAI"), item("preparing", "PERSIAPAN"), item("running", "BERJALAN"), item("legacy", "LEGACY")] };
    hook.rerender();
    expect(hook.result.current.projects.map(p => p.id)).toEqual(["running", "preparing", "completed", "archived", "legacy"]);
    expect(hook.result.current.isError).toBe(false);
    hook.result.current.refetch(); expect(state.projects.refetch).toHaveBeenCalledOnce();
  });
  it("waits for a complete project/date scope before loading expenses", async () => {
    const { client, wrapper } = setup();
    state.list.mockResolvedValue({ data: [], meta: { totalItems: 0 } });
    const base = { projectId: "", dateFrom: "", dateTo: "", page: 1 };
    const hook = renderHook(({ params }) => useOfficeExpenseListQuery(params), { wrapper, initialProps: { params: base } });
    expect(hook.result.current.fetchStatus).toBe("idle"); expect(state.list).not.toHaveBeenCalled();
    const params = { projectId: "p", dateFrom: "2026-01-01", dateTo: "2026-02-01", page: 1 };
    hook.rerender({ params }); await waitFor(() => expect(hook.result.current.isSuccess).toBe(true));
    expect(state.list).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    hook.unmount(); client.clear();
  });
  it("waits for project and anchor date before loading a summary", async () => {
    const { client, wrapper } = setup();
    state.summary.mockResolvedValue({ totalAmount: "10" });
    const base = { projectId: "", anchorDate: "", period: "daily" as const };
    const hook = renderHook(({ params }) => useOfficeExpenseSummaryQuery(params), { wrapper, initialProps: { params: base } });
    expect(hook.result.current.fetchStatus).toBe("idle"); expect(state.summary).not.toHaveBeenCalled();
    const params = { ...base, projectId: "p", anchorDate: "2026-01-01" };
    hook.rerender({ params }); await waitFor(() => expect(hook.result.current.isSuccess).toBe(true));
    expect(state.summary).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    hook.unmount(); client.clear();
  });
});
