// @vitest-environment jsdom

import type { PropsWithChildren } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DailyReportDetail, ListReportsQuery, PaginatedReportsResponse } from "../../types/sm-supervisor-report.types";
import { useMyReportHistoryQuery, useReportDetailQuery } from "../sm-supervisor-report.hooks";

const mocks = vi.hoisted(() => ({ getReportById: vi.fn(), listReports: vi.fn() }));
vi.mock("../../api/sm-supervisor-report.api", () => ({ reportApi: mocks }));

const detail = { id: "report-1", photos: [] } as unknown as DailyReportDetail;
const page: PaginatedReportsResponse = {
  success: true,
  message: "ok",
  data: [],
  meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false },
};
const query: ListReportsQuery = { scope: "team", page: 1, pageSize: 20, sortBy: "reportDate", sortOrder: "desc" };

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("site-manager supervisor report hooks", () => {
  beforeEach(() => vi.clearAllMocks());

  it("does not request a detail without an id", () => {
    const { result } = renderHook(() => useReportDetailQuery(), { wrapper: createWrapper() });
    expect(result.current.fetchStatus).toBe("idle");
    expect(mocks.getReportById).not.toHaveBeenCalled();
  });

  it("requests detail with its signal and selected API surface", async () => {
    mocks.getReportById.mockResolvedValue(detail);
    const { result } = renderHook(() => useReportDetailQuery("report-1", "office"), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.data).toBe(detail));
    expect(mocks.getReportById).toHaveBeenCalledWith("report-1", expect.any(AbortSignal));
  });

  it("loads report history by default and honors disabled queries", async () => {
    mocks.listReports.mockResolvedValue(page);
    const { result, rerender } = renderHook(({ enabled }) => useMyReportHistoryQuery(query, enabled), {
      initialProps: { enabled: false },
      wrapper: createWrapper(),
    });
    expect(result.current.fetchStatus).toBe("idle");
    rerender({ enabled: true });
    await waitFor(() => expect(result.current.data).toBe(page));
    expect(mocks.listReports).toHaveBeenCalledWith(query, expect.any(AbortSignal));
  });
});
