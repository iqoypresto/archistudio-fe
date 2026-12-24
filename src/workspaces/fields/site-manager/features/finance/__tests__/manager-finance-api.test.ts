import { beforeEach, describe, expect, it, vi } from "vitest";
import { expenseApi } from "../api/expense.api";
import { managerFinanceApi } from "../api/manager-finance.api";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: http }));

beforeEach(() => http.get.mockReset());

describe("manager finance APIs", () => {
  it("loads the weekly project and area context with an abort signal", async () => {
    const signal = new AbortController().signal;
    const data = { projects: [{ id: "p-1", code: "P-1", name: "Project" }], areas: [] };
    http.get.mockResolvedValue({ data: { data } });
    await expect(managerFinanceApi.context("2026-12-14", signal)).resolves.toEqual(data);
    expect(http.get).toHaveBeenCalledWith("/fields/site-manager/expenses/context", { params: { weekStart: "2026-12-14" }, signal });
  });

  it("lists the selected week with its six-day end date and scoped filters", async () => {
    const signal = new AbortController().signal; const response = { data: [], meta: {} };
    http.get.mockResolvedValue({ data: response });
    const scope = { projectId: "p-1", weekStart: "2026-12-14", areaId: "a-1", category: "MEAL" as const, page: 3, sortBy: "highest" as const };
    await expect(managerFinanceApi.list(scope, signal)).resolves.toEqual(response);
    expect(http.get).toHaveBeenCalledWith("/fields/site-manager/expenses", { params: { projectId: "p-1", areaId: "a-1", category: "MEAL", dateFrom: "2026-12-14", dateTo: "2026-12-20", page: 3, pageSize: 20, sortBy: "highest" }, signal });
  });

  it("loads weekly summary and an XLSX blob", async () => {
    const scope = { projectId: "p-1", weekStart: "2026-12-14", page: 1 };
    const summary = { totalAmount: "100" }; const blob = new Blob(["xlsx"]); const signal = new AbortController().signal;
    http.get.mockResolvedValueOnce({ data: { data: summary } }).mockResolvedValueOnce({ data: blob });
    await expect(managerFinanceApi.summary(scope, signal)).resolves.toEqual(summary);
    await expect(managerFinanceApi.export(scope, signal)).resolves.toBe(blob);
    expect(http.get).toHaveBeenNthCalledWith(1, "/fields/site-manager/expenses/weekly-summary", { params: scope, signal });
    expect(http.get).toHaveBeenNthCalledWith(2, "/fields/site-manager/expenses/export.xlsx", { params: scope, signal, responseType: "blob" });
  });

  it("loads paginated expense records and summary for the selected API surface", async () => {
    const signal = new AbortController().signal; const list = { data: [], meta: {} }; const summary = { totalAmount: "0", categories: [] };
    http.get.mockResolvedValueOnce({ data: list }).mockResolvedValueOnce({ data: { data: summary } });
    await expect(expenseApi.list("p-1", "office", signal, 4)).resolves.toEqual(list);
    await expect(expenseApi.summary("p-1", "2026-12-14", "fields/supervisor", signal)).resolves.toEqual(summary);
    expect(http.get).toHaveBeenNthCalledWith(1, "/office/expenses", { params: { projectId: "p-1", page: 4, pageSize: 30 }, signal });
    expect(http.get).toHaveBeenNthCalledWith(2, "/fields/supervisor/expenses/weekly-summary", { params: { projectId: "p-1", weekStart: "2026-12-14" }, signal });
  });

  it("exports a CSV blob using the requested surface", async () => {
    const blob = new Blob(["csv"]); http.get.mockResolvedValue({ data: blob });
    await expect(expenseApi.exportCsv("p-1", "2026-12-14", "fields/site-manager")).resolves.toBe(blob);
    expect(http.get).toHaveBeenCalledWith("/fields/site-manager/expenses/export", { params: { projectId: "p-1", weekStart: "2026-12-14" }, responseType: "blob" });
  });
});
