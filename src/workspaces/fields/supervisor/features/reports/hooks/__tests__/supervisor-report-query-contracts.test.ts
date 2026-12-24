// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reportApi } from "../../api/supervisor-report.api";
import { reportObligationApi } from "../../api/report-obligation.api";
import { useMyAreasStatusQuery, useMyReportWorkItemsQuery } from "../use-report-obligations";
import { useMyReportHistoryQuery, useReportDetailQuery, useSubmitNewReportMutation } from "../use-supervisor-reports";
const state = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn(), csrf: vi.fn(), query: vi.fn(), mutation: vi.fn(), invalidate: vi.fn(), cache: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: state.get, post: state.post, delete: state.delete, defaults: { baseURL: "/api/v1" } }, getCsrfToken: state.csrf }));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: unknown) => { state.query(options); return options; }, useMutation: (options: unknown) => { state.mutation(options); return options; }, useQueryClient: () => ({ invalidateQueries: state.invalidate, setQueryData: state.cache }) }));
const signal = new AbortController().signal;
const payload = { areaId: "a", reportDate: "2026-01-01", reportType: "NO_WORK" as const, noWorkReason: "Libur", sessionId: "s" };
function query() { return state.query.mock.lastCall![0] as { enabled?: boolean; queryFn: (context: { signal: AbortSignal }) => Promise<unknown> }; }
describe("Supervisor reporting request contracts", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("creates, cancels and submits upload sessions with proper timeouts", async () => {
    const result = { id: "r" }; state.post.mockResolvedValue({ data: { data: result } }); state.delete.mockResolvedValue({ data: { data: { cancelled: true } } });
    await expect(reportApi.createUploadSession({ areaId: "a", reportDate: "2026-01-01" })).resolves.toBe(result);
    expect(state.post).toHaveBeenLastCalledWith("/fields/supervisor/reports/upload-sessions", { areaId: "a", reportDate: "2026-01-01" });
    await reportApi.cancelUploadSession("s"); expect(state.delete).toHaveBeenLastCalledWith("/fields/supervisor/reports/upload-sessions/s", { timeout: 60000 });
    await expect(reportApi.submitNew(payload)).resolves.toBe(result);
    expect(state.post).toHaveBeenLastCalledWith("/fields/supervisor/reports/submit", payload, { timeout: 45000 });
  });
  it("uses a keepalive authenticated cancellation on page hide and handles token failure", async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true }); vi.stubGlobal("fetch", fetch); state.csrf.mockResolvedValueOnce("csrf");
    reportApi.cancelUploadSessionOnPageHide("s"); await Promise.resolve();
    expect(fetch).toHaveBeenCalledWith("/api/v1/fields/supervisor/reports/upload-sessions/s", { method: "DELETE", credentials: "include", keepalive: true, headers: { "X-CSRF-Token": "csrf" } });
    state.csrf.mockRejectedValueOnce(new Error("Unavailable")); reportApi.cancelUploadSessionOnPageHide("s"); await Promise.resolve(); await Promise.resolve();
    expect(fetch).toHaveBeenCalledOnce();
  });
  it("loads history/detail and report obligations on their selected surfaces", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    await reportApi.listReports(); expect(state.get).toHaveBeenLastCalledWith("/office/reports", { params: undefined, signal: undefined });
    await reportApi.listReports({ page: 2 }, "fields/supervisor", signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports", { params: { page: 2 }, signal });
    await reportApi.getReportById("r"); expect(state.get).toHaveBeenLastCalledWith("/office/reports/r");
    await reportApi.getReportById("r", "fields/supervisor"); expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports/r");
    await reportObligationApi.getMyAreasStatus(); expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports/my-areas-status");
    const filters = { status: "ALL" as const, page: 1, pageSize: 10 };
    await reportObligationApi.listMyReportWorkItems(filters, signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports/my-obligations", { params: filters, signal });
  });
  it("gates empty detail IDs and propagates history/obligation filters", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    renderHook(() => useReportDetailQuery()); expect(query().enabled).toBe(false);
    renderHook(() => useReportDetailQuery("r", "fields/supervisor")); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports/r");
    renderHook(() => useMyReportHistoryQuery({ page: 2 }, false)); expect(query().enabled).toBe(false); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports", { params: { page: 2 }, signal });
    renderHook(() => useMyAreasStatusQuery()); await query().queryFn({ signal });
    const filters = { status: "LATE" as const, page: 2, pageSize: 10 };
    renderHook(() => useMyReportWorkItemsQuery(filters)); expect(query().enabled).toBe(true); await query().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/reports/my-obligations", { params: filters, signal });
  });
  it("caches the submitted detail and refreshes dependent query groups", async () => {
    const report = { id: "r" }; state.post.mockResolvedValue({ data: { data: report } }); state.invalidate.mockResolvedValue(undefined);
    renderHook(() => useSubmitNewReportMutation());
    const mutation = state.mutation.mock.lastCall![0] as { mutationFn: (input: typeof payload) => Promise<unknown>; onSuccess: (result: { id: string }) => void };
    await expect(mutation.mutationFn(payload)).resolves.toBe(report); mutation.onSuccess(report);
    expect(state.cache).toHaveBeenCalledWith(expect.any(Array), report); expect(state.invalidate).toHaveBeenCalledTimes(4);
  });
});
