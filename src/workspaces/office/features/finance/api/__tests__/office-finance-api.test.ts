import { describe, expect, it, vi } from "vitest";
import { officeFinanceApi } from "../office-finance.api";
const get = vi.hoisted(() => vi.fn());
vi.mock("@/core/api/http-client", () => ({ api: { get } }));
const params = { projectId: "p", period: "daily" as const, anchorDate: "2026-02-02" };
describe("Office finance API contract", () => {
  it("defaults list page size and forwards filters and cancellation", async () => {
    const page = { data: [] }; get.mockResolvedValue({ data: page });
    const base = { projectId: "p", dateFrom: "2026-02-01", dateTo: "2026-02-28", page: 1 };
    await expect(officeFinanceApi.list(base)).resolves.toBe(page);
    expect(get).toHaveBeenLastCalledWith("/office/expenses", { params: { ...base, pageSize: 30 }, signal: undefined });
    const signal = new AbortController().signal;
    const filters = { ...base, areaId: "a", category: "MEAL" as const, sortBy: "highest" as const, pageSize: 10 };
    await officeFinanceApi.list(filters, signal);
    expect(get).toHaveBeenLastCalledWith("/office/expenses", { params: filters, signal });
  });
  it("unwraps summary data with optional category and area", async () => {
    const summary = { totalAmount: "100" }; get.mockResolvedValue({ data: { data: summary } });
    await expect(officeFinanceApi.summary(params)).resolves.toBe(summary);
    expect(get).toHaveBeenLastCalledWith("/office/expenses/summary", { params, signal: undefined });
    const filtered = { ...params, areaId: "a", category: "OTHER" as const };
    await officeFinanceApi.summary(filtered);
    expect(get).toHaveBeenLastCalledWith("/office/expenses/summary", { params: filtered, signal: undefined });
  });
  it.each([
    [undefined, "pengeluaran-daily-2026-02-02.csv"],
    [null, "pengeluaran-daily-2026-02-02.csv"],
    [{}, "pengeluaran-daily-2026-02-02.csv"],
    [{ "CONTENT-DISPOSITION": 'attachment; filename="expenses.csv"' }, "expenses.csv"],
    [{ "content-disposition": "attachment; filename*=UTF-8''Biaya%20Februari.csv" }, "Biaya Februari.csv"],
    [{ "content-disposition": "attachment; filename*=UTF-8''%broken; filename=backup.csv" }, "backup.csv"],
    [{ "content-disposition": 'attachment; filename="/\\"' }, "pengeluaran-daily-2026-02-02.csv"],
    [{ "content-disposition": "attachment; filename*=UTF-8''%2F" }, "pengeluaran-daily-2026-02-02.csv"],
    [{ "content-disposition": 7 }, "pengeluaran-daily-2026-02-02.csv"],
    [{ get: () => 'attachment; filename="from-get.csv"' }, "from-get.csv"],
    [{ get: () => undefined }, "pengeluaran-daily-2026-02-02.csv"],
  ])("reads export filenames from supported headers %j", async (headers, fileName) => {
    const blob = new Blob(["csv"]); get.mockResolvedValue({ data: blob, headers });
    await expect(officeFinanceApi.exportCsv(params)).resolves.toEqual({ blob, fileName });
    expect(get).toHaveBeenLastCalledWith("/office/expenses/export", { params, responseType: "blob" });
  });
  it("requests XLSX export with the matching fallback extension", async () => {
    const blob = new Blob(["xlsx"]); get.mockResolvedValue({ data: blob, headers: {} });
    await expect(officeFinanceApi.exportXlsx(params)).resolves.toEqual({ blob, fileName: "pengeluaran-daily-2026-02-02.xlsx" });
    expect(get).toHaveBeenLastCalledWith("/office/expenses/export-xlsx", { params, responseType: "blob" });
  });
});
