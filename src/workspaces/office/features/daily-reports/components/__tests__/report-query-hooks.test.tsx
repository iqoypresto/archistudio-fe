// @vitest-environment jsdom
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useOfficeReportsQuery, useReportDetailQuery } from "../../hooks/report.hooks";
import { useOfficeSiteManagerReportDetailQuery, useOfficeSiteManagerReportHistoryQuery } from "../../../site-manager-reports/hooks/site-manager-report.hooks";
import { useProjectStorageStatus } from "../../../projects/hooks/project-storage.hooks";
const mocks = vi.hoisted(() => ({
  list: vi.fn(), detail: vi.fn(), smList: vi.fn(), smDetail: vi.fn(), storage: vi.fn(), role: "OWNER" as string | undefined,
}));
vi.mock("../../api/report.api", () => ({ reportApi: { listReports: mocks.list, getReportById: mocks.detail } }));
vi.mock("../../../site-manager-reports/api/site-manager-report.api", () => ({ officeSiteManagerReportApi: { list: mocks.smList, getById: mocks.smDetail } }));
vi.mock("../../../projects/api/project.api", () => ({ projectApi: { getStorageStatus: mocks.storage } }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (state: unknown) => unknown) => select({ user: mocks.role ? { id: "u", role: mocks.role } : null }) }));
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return { client, wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}
describe("Office report query hooks", () => {
  it("disables absent IDs and loads detail on both surfaces", async () => {
    mocks.detail.mockResolvedValue({ id: "r" });
    const { wrapper, client } = setup();
    const disabled = renderHook(() => useReportDetailQuery(), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(mocks.detail).not.toHaveBeenCalled();
    const detail = renderHook(() => useReportDetailQuery("r"), { wrapper });
    await waitFor(() => expect(detail.result.current.isSuccess).toBe(true));
    expect(mocks.detail).toHaveBeenCalledWith("r", "office");
    const fields = renderHook(() => useReportDetailQuery("r", "fields/site-manager"), { wrapper });
    await waitFor(() => expect(fields.result.current.isSuccess).toBe(true));
    expect(mocks.detail).toHaveBeenCalledWith("r", "fields/site-manager");
    client.clear();
  });
  it("loads reports with filters and abort signals and respects disabled lists", async () => {
    mocks.list.mockResolvedValue({ data: [], meta: { totalItems: 0 } });
    const { wrapper, client } = setup();
    renderHook(() => useOfficeReportsQuery({}, false), { wrapper });
    expect(mocks.list).not.toHaveBeenCalled();
    const list = renderHook(() => useOfficeReportsQuery({ page: 2 }, true, { keepPreviousData: true }), { wrapper });
    await waitFor(() => expect(list.result.current.isSuccess).toBe(true));
    expect(mocks.list).toHaveBeenCalledWith({ page: 2 }, "office", expect.any(AbortSignal));
    client.clear();
  });
  it("normalizes SM history filters and loads encoded detail through its API", async () => {
    mocks.smList.mockResolvedValue({ data: [] }); mocks.smDetail.mockResolvedValue({ id: "r" });
    const { wrapper, client } = setup();
    const history = renderHook(() => useOfficeSiteManagerReportHistoryQuery(), { wrapper });
    await waitFor(() => expect(history.result.current.isSuccess).toBe(true));
    expect(mocks.smList).toHaveBeenCalledWith({ page: 1, pageSize: 20 }, expect.any(AbortSignal));
    const filters = { page: 3, pageSize: 10, projectId: "p", type: "URGENT" as const, dateFrom: "2026-01-01", dateTo: "2026-02-01" };
    const filtered = renderHook(() => useOfficeSiteManagerReportHistoryQuery(filters), { wrapper });
    await waitFor(() => expect(filtered.result.current.isSuccess).toBe(true));
    expect(mocks.smList).toHaveBeenCalledWith(filters, expect.any(AbortSignal));
    renderHook(() => useOfficeSiteManagerReportDetailQuery(""), { wrapper });
    expect(mocks.smDetail).not.toHaveBeenCalled();
    const detail = renderHook(() => useOfficeSiteManagerReportDetailQuery("r"), { wrapper });
    await waitFor(() => expect(detail.result.current.isSuccess).toBe(true));
    expect(mocks.smDetail).toHaveBeenCalledWith("r", expect.any(AbortSignal));
    client.clear();
  });
  it.each(["OWNER", "ADMIN", "SUPERVISOR", undefined])("gates storage reads for %s", async (role) => {
    mocks.role = role; mocks.storage.mockResolvedValue({ state: "READY" });
    const { wrapper, client } = setup();
    const hook = renderHook(() => useProjectStorageStatus("p"), { wrapper });
    const allowed = role === "OWNER" || role === "ADMIN";
    expect(hook.result.current.enabled).toBe(allowed);
    if (allowed) {
      await waitFor(() => expect(hook.result.current.isSuccess).toBe(true));
      expect(mocks.storage).toHaveBeenCalledWith("p", expect.any(AbortSignal));
    } else expect(mocks.storage).not.toHaveBeenCalled();
    client.clear();
  });
});
