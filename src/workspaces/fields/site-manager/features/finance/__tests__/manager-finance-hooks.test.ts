import { beforeEach, describe, expect, it, vi } from "vitest";
import { useManagerFinance, useManagerFinanceContext, useManagerFinanceSummary } from "../hooks/manager-finance.hooks";
import { useExpenseListQuery, useExpenseSummaryQuery } from "../hooks/expense.hooks";

const dependencies = vi.hoisted(() => ({
  useQuery: vi.fn((options: unknown) => options),
  placeholder: vi.fn(() => undefined),
  financeApi: { context: vi.fn(), list: vi.fn(), summary: vi.fn() },
  expenseApi: { list: vi.fn(), summary: vi.fn() },
}));
vi.mock("@tanstack/react-query", () => ({ useQuery: dependencies.useQuery }));
vi.mock("@/shared/lib/scoped-placeholder", () => ({ scopedPlaceholder: dependencies.placeholder }));
vi.mock("../api/manager-finance.api", () => ({ managerFinanceApi: dependencies.financeApi }));
vi.mock("../api/expense.api", () => ({ expenseApi: dependencies.expenseApi }));

beforeEach(() => {
  dependencies.useQuery.mockClear(); dependencies.placeholder.mockClear();
  dependencies.financeApi.context.mockReset(); dependencies.financeApi.list.mockReset(); dependencies.financeApi.summary.mockReset();
  dependencies.expenseApi.list.mockReset(); dependencies.expenseApi.summary.mockReset();
});

type QueryOptions = { queryKey: unknown[]; enabled?: boolean; staleTime?: number; queryFn: (context: { signal: AbortSignal }) => Promise<unknown>; placeholderData?: unknown };
function query(index = 0) { return dependencies.useQuery.mock.calls[index]?.[0] as QueryOptions; }

describe("manager finance query hooks", () => {
  it("loads context with the selected week and forwards its abort signal", async () => {
    const result = { projects: [], areas: [] }; const signal = new AbortController().signal;
    dependencies.financeApi.context.mockResolvedValue(result);
    const returned = useManagerFinanceContext("2026-12-14");
    expect(query().queryKey).toEqual(["site-manager", "finance", "context", "2026-12-14"]);
    await expect(query().queryFn({ signal })).resolves.toEqual(result);
    expect(dependencies.financeApi.context).toHaveBeenCalledWith("2026-12-14", signal);
    expect(returned).toBe(query());
  });

  it("runs list and summary only when their respective scopes are enabled", async () => {
    const scope = { projectId: "p-1", weekStart: "2026-12-14", page: 2, sortBy: "oldest" as const };
    const signal = new AbortController().signal;
    const listResult = { data: [], meta: {} }; const summaryResult = { totalAmount: "0" };
    dependencies.financeApi.list.mockResolvedValue(listResult); dependencies.financeApi.summary.mockResolvedValue(summaryResult);
    const result = useManagerFinance(scope, true, false);
    expect(dependencies.useQuery).toHaveBeenCalledTimes(2);
    expect(query(0).enabled).toBe(false);
    expect(query(1).enabled).toBe(true);
    expect(query(0).queryKey).toContain("list");
    expect(dependencies.placeholder).toHaveBeenCalledWith(["site-manager", "finance", "list", scope], { fields: ["page", "sortBy"] });
    await expect(query(0).queryFn({ signal })).resolves.toEqual(listResult);
    await expect(query(1).queryFn({ signal })).resolves.toEqual(summaryResult);
    expect(dependencies.financeApi.list).toHaveBeenCalledWith(scope, signal);
    expect(dependencies.financeApi.summary).toHaveBeenCalledWith(scope, signal);
    expect(result.list).toBe(query(0));
    expect(result.summary).toBe(query(1));
  });

  it("can disable summary independently", () => {
    useManagerFinanceSummary({ projectId: "p-1", weekStart: "2026-12-14", page: 1 }, false);
    expect(query().enabled).toBe(false);
  });

  it("gates expense list and summary queries on IDs and enabled state", async () => {
    const signal = new AbortController().signal;
    dependencies.expenseApi.list.mockResolvedValue({ data: [] }); dependencies.expenseApi.summary.mockResolvedValue({ totalAmount: "0" });
    useExpenseListQuery("p-1", "office", 3, true);
    expect(query().enabled).toBe(true);
    expect(query().staleTime).toBe(30000);
    await expect(query().queryFn({ signal })).resolves.toEqual({ data: [] });
    expect(dependencies.expenseApi.list).toHaveBeenCalledWith("p-1", "office", signal, 3);

    dependencies.useQuery.mockClear();
    useExpenseListQuery("", "office", 1, true);
    expect(query().enabled).toBe(false);
    dependencies.useQuery.mockClear();
    useExpenseListQuery("p-1", "office", 1, false);
    expect(query().enabled).toBe(false);

    dependencies.useQuery.mockClear();
    useExpenseSummaryQuery("p-1", "2026-12-14", "fields/site-manager", true);
    expect(query().enabled).toBe(true);
    await expect(query().queryFn({ signal })).resolves.toEqual({ totalAmount: "0" });
    expect(dependencies.expenseApi.summary).toHaveBeenCalledWith("p-1", "2026-12-14", "fields/site-manager", signal);
    dependencies.useQuery.mockClear();
    useExpenseSummaryQuery("p-1", "", "office", true);
    expect(query().enabled).toBe(false);
    dependencies.useQuery.mockClear();
    useExpenseSummaryQuery("", "2026-12-14", "office", false);
    expect(query().enabled).toBe(false);
  });
});
