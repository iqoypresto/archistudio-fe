import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DailyReportDetail, PaginatedReportsResponse } from "../../types/sm-supervisor-report.types";
import { reportApi } from "../sm-supervisor-report.api";

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: mocks.get } }));

const page: PaginatedReportsResponse = {
  success: true,
  message: "ok",
  data: [],
  meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false },
};
const detail = { id: "report-1", photos: [] } as unknown as DailyReportDetail;

describe("site-manager supervisor report API", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists reports with an optional query and signal and returns the payload", async () => {
    const signal = new AbortController().signal;
    mocks.get.mockResolvedValue({ data: page });
    await expect(reportApi.listReports({ scope: "team", page: 2 }, signal)).resolves.toBe(page);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/supervisor-reports", { params: { scope: "team", page: 2 }, signal });
  });

  it("supports an empty list query and unwraps report detail", async () => {
    mocks.get.mockResolvedValueOnce({ data: page }).mockResolvedValueOnce({ data: { success: true, message: "ok", data: detail } });
    await expect(reportApi.listReports()).resolves.toBe(page);
    expect(mocks.get).toHaveBeenNthCalledWith(1, "/fields/site-manager/supervisor-reports", { params: undefined, signal: undefined });

    const signal = new AbortController().signal;
    await expect(reportApi.getReportById("report-1", signal)).resolves.toBe(detail);
    expect(mocks.get).toHaveBeenNthCalledWith(2, "/fields/site-manager/supervisor-reports/report-1", { signal });
  });
});
