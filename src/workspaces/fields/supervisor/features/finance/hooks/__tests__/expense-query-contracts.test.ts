// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { expenseApi } from "../../api/expense.api";
import { supervisorBootstrapApi } from "../../api/supervisor-bootstrap.api";
import { useSupervisorBootstrapQuery } from "../supervisor-bootstrap.hooks";
import { useCreateExpenseMutation, useExpenseContextQuery, useExpenseDetailQuery, useExpenseListQuery, useExpensePeriodsQuery, useExpenseSummaryQuery } from "../expense.hooks";
import type { CreateExpensePayload } from "../../types/expense.types";
const state = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), query: vi.fn(), mutation: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: state.get, post: state.post } }));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: unknown) => { state.query(options); return options; }, useMutation: (options: unknown) => { state.mutation(options); return options; }, useQueryClient: () => ({ invalidateQueries: state.invalidate }) }));
const signal = new AbortController().signal;
function query() { return state.query.mock.lastCall![0] as { enabled?: boolean; queryFn: (context: { signal: AbortSignal }) => Promise<unknown> }; }
describe("Supervisor expense transport and query contracts", () => {
  it("loads context, detail and bootstrap envelopes", async () => {
    state.get.mockResolvedValue({ data: { data: { id: "result" } } });
    await expect(expenseApi.context(signal)).resolves.toEqual({ id: "result" });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/context", { signal });
    await expenseApi.detail("e", signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/e", { signal });
    await supervisorBootstrapApi.get(signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/home", { signal });
    renderHook(() => useSupervisorBootstrapQuery()); expect(query().enabled).toBe(true);
    await query().queryFn({ signal });
    renderHook(() => useSupervisorBootstrapQuery(false)); expect(query().enabled).toBe(false);
    renderHook(() => useExpenseContextQuery()); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/context", { signal });
    renderHook(() => useExpenseDetailQuery("e")); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/e", { signal });
  });
  it("requests weekly periods, summary, exports and filtered history", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    await expenseApi.list("p", "fields/supervisor");
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses", { params: { projectId: "p", areaId: undefined, page: 1, pageSize: 10, dateFrom: undefined, dateTo: undefined }, signal: undefined });
    renderHook(() => useExpenseListQuery("", "", "", 1)); expect(query().enabled).toBe(false);
    renderHook(() => useExpenseListQuery("p", "a", "2026-01-05", 2)); expect(query().enabled).toBe(true); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses", { params: { projectId: "p", areaId: "a", page: 2, pageSize: 10, dateFrom: "2026-01-05", dateTo: "2026-01-11" }, signal });
    renderHook(() => useExpenseSummaryQuery("", "", "")); expect(query().enabled).toBe(false);
    renderHook(() => useExpenseSummaryQuery("p", "a", "2026-01-05")); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/weekly-summary", { params: { projectId: "p", areaId: "a", weekStart: "2026-01-05" }, signal });
    renderHook(() => useExpensePeriodsQuery("p", "a", 2, "", false)); expect(query().enabled).toBe(false); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/periods", { params: { projectId: "p", areaId: "a", page: 2, pageSize: 12, month: undefined }, signal });
    renderHook(() => useExpensePeriodsQuery("p", "a", 1, "2026-01", true)); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/expenses/periods", expect.objectContaining({ params: expect.objectContaining({ month: "2026-01" }) }));
    const blob = new Blob(["csv"]); state.get.mockResolvedValueOnce({ data: blob });
    await expect(expenseApi.exportCsv("p", "2026-01-05", "fields/supervisor")).resolves.toBe(blob);
  });
  it("strips cancellation from the create body and invalidates expense caches", async () => {
    const payload: CreateExpensePayload = { expenseId: "e", category: "MEAL", expenseDate: "2026-01-01", amount: 100, description: "Makan", proofStoredFileId: "f" };
    state.post.mockResolvedValue({ data: { data: { id: "e" } } }); state.invalidate.mockResolvedValue(undefined);
    renderHook(() => useCreateExpenseMutation());
    const mutation = state.mutation.mock.lastCall![0] as { mutationFn: (payload: CreateExpensePayload & { signal?: AbortSignal }) => Promise<unknown>; onSuccess: () => Promise<unknown> };
    await expect(mutation.mutationFn({ ...payload, signal })).resolves.toEqual({ id: "e" });
    expect(state.post).toHaveBeenCalledWith("/fields/supervisor/expenses", payload, { signal, timeout: 45000 });
    await mutation.onSuccess(); expect(state.invalidate).toHaveBeenCalledWith({ queryKey: ["expenses"], refetchType: "none" });
  });
});

