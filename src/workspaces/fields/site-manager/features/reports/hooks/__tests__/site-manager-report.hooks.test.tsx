// @vitest-environment jsdom

import type { PropsWithChildren } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateSiteManagerReportPayload, ManagerObligations, SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { useCreateSiteManagerReportMutation, useSiteManagerReportDetailQuery, useSiteManagerReportHistoryQuery, useSiteManagerReportObligationsQuery } from "../site-manager-report.hooks";

const mocks = vi.hoisted(() => ({
  obligations: vi.fn(), list: vi.fn(), getById: vi.fn(), createWeekly: vi.fn(), createUrgent: vi.fn(),
  success: vi.fn(), error: vi.fn(),
}));
vi.mock("../../api/site-manager-report.api", () => ({ siteManagerReportApi: mocks }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));

const report = { id: "report-1" } as SiteManagerReportListItem;
const list = { success: true as const, message: "ok", data: [report], meta: { page: 1, pageSize: 20, totalItems: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false } };
const obligations = { items: [], summary: { currentWeekMissing: 0, overdueMissing: 0, totalMissing: 0 }, projects: [], meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false } } satisfies ManagerObligations;
const payload: CreateSiteManagerReportPayload = { sessionId: "session-1", reportId: "report-1", areaId: "area-1", eventDate: "2026-12-23", bodyBlocks: [], photos: [] };

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
  return function Wrapper({ children }: PropsWithChildren) { return <QueryClientProvider client={client}>{children}</QueryClientProvider>; };
}

describe("site manager report queries", () => {
  beforeEach(() => vi.clearAllMocks());

  it("loads obligations and report history using the requested filters and surfaces", async () => {
    mocks.obligations.mockResolvedValue(obligations);
    mocks.list.mockResolvedValue(list);
    const wrapper = createWrapper();
    const obligationHook = renderHook(() => useSiteManagerReportObligationsQuery({ projectId: "project-1", page: 2 }), { wrapper });
    await waitFor(() => expect(obligationHook.result.current.data).toBe(obligations));
    expect(mocks.obligations).toHaveBeenCalledWith(expect.any(AbortSignal), { projectId: "project-1", page: 2 });

    const historyHook = renderHook(() => useSiteManagerReportHistoryQuery(3, 10, "office", { projectId: "project-1", type: "URGENT" }), { wrapper });
    await waitFor(() => expect(historyHook.result.current.data).toBe(list));
    expect(mocks.list).toHaveBeenCalledWith(3, 10, expect.any(AbortSignal), "office", { projectId: "project-1", type: "URGENT" });
  });

  it("loads report detail and disables the query for an empty id", async () => {
    mocks.getById.mockResolvedValue(report);
    const wrapper = createWrapper();
    const disabled = renderHook(() => useSiteManagerReportDetailQuery(""), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(mocks.getById).not.toHaveBeenCalled();
    const enabled = renderHook(() => useSiteManagerReportDetailQuery("report-1", "office"), { wrapper });
    await waitFor(() => expect(enabled.result.current.data).toBe(report));
    expect(mocks.getById).toHaveBeenCalledWith("report-1", expect.any(AbortSignal), "office");
  });
});

describe("create report mutation", () => {
  beforeEach(() => vi.clearAllMocks());

  it("creates weekly and urgent reports, invalidates related queries and shows success", async () => {
    mocks.createWeekly.mockResolvedValue(report);
    mocks.createUrgent.mockResolvedValue(report);
    const { result: weekly } = renderHook(() => useCreateSiteManagerReportMutation("WEEKLY"), { wrapper: createWrapper() });
    await act(async () => { await weekly.current.mutateAsync(payload); });
    expect(mocks.createWeekly).toHaveBeenCalledWith(payload);
    expect(mocks.success).toHaveBeenCalledWith("Laporan Site Manager berhasil dikirim.");

    const { result: urgent } = renderHook(() => useCreateSiteManagerReportMutation("URGENT"), { wrapper: createWrapper() });
    await act(async () => { await urgent.current.mutateAsync(payload); });
    expect(mocks.createUrgent).toHaveBeenCalledWith(payload);
    expect(mocks.success).toHaveBeenCalledTimes(2);
  });

  it("shows the error message or a fallback for non-Error failures", async () => {
    const { result } = renderHook(() => useCreateSiteManagerReportMutation("WEEKLY"), { wrapper: createWrapper() });
    mocks.createWeekly.mockRejectedValueOnce(new Error("Upload ditolak."));
    await act(async () => { await expect(result.current.mutateAsync(payload)).rejects.toThrow("Upload ditolak."); });
    expect(mocks.error).toHaveBeenCalledWith("Upload ditolak.");

    mocks.createWeekly.mockRejectedValueOnce("offline");
    await act(async () => { await expect(result.current.mutateAsync(payload)).rejects.toBe("offline"); });
    expect(mocks.error).toHaveBeenCalledWith("Gagal mengirim laporan.");
  });
});
