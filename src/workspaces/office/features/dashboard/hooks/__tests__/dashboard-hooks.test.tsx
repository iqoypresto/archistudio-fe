// @vitest-environment jsdom
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDashboardSummary, useSupervisorLateness, useFetchDailyReportPdfMutation, useFetchMonthlyReportPdfMutation, useFetchDailyReportRangePdfMutation, useFetchSingleReportPdfMutation } from "../dashboard.hooks";
const mocks = vi.hoisted(() => ({ summary: vi.fn(), lateness: vi.fn(), daily: vi.fn(), monthly: vi.fn(), range: vi.fn(), single: vi.fn(), error: vi.fn() }));
vi.mock("../../api/dashboard.api", () => ({ dashboardApi: { getDashboardSummary: mocks.summary, getSupervisorLatenessView: mocks.lateness } }));
vi.mock("../../../daily-reports/api/pdf-export.api", () => ({ pdfExportApi: { fetchDailyReportPdf: mocks.daily, fetchMonthlyReportPdf: mocks.monthly, fetchDailyReportRangePdf: mocks.range, fetchSingleReportPdf: mocks.single } }));
vi.mock("sonner", () => ({ toast: { error: mocks.error } }));
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } });
  return { client, wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}
function useDaily() { const mutation = useFetchDailyReportPdfMutation(); return { run: () => mutation.mutateAsync({ projectId: "p", date: "2026-02-01" }) }; }
function useMonthly() { const mutation = useFetchMonthlyReportPdfMutation(); return { run: () => mutation.mutateAsync({ projectId: "p", month: "2026-02" }) }; }
function useRange() { const mutation = useFetchDailyReportRangePdfMutation(); return { run: () => mutation.mutateAsync({ projectId: "p", fromDate: "2026-02-01", toDate: "2026-02-28" }) }; }
describe("Dashboard queries and PDF mutations", () => {
  it("respects disabled queries then fetches summaries and lateness", async () => {
    mocks.summary.mockResolvedValue({ metrics: {} }); mocks.lateness.mockResolvedValue({ data: [] });
    const { wrapper, client } = setup();
    const disabled = renderHook(() => useDashboardSummary({}, { enabled: false }), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(mocks.summary).not.toHaveBeenCalled();
    const summary = renderHook(() => useDashboardSummary({ projectId: "p" }), { wrapper });
    await waitFor(() => expect(summary.result.current.isSuccess).toBe(true));
    expect(mocks.summary).toHaveBeenCalledWith({ projectId: "p" });
    const lateness = renderHook(() => useSupervisorLateness(), { wrapper });
    await waitFor(() => expect(lateness.result.current.isSuccess).toBe(true));
    expect(mocks.lateness).toHaveBeenCalledWith({});
    renderHook(() => useSupervisorLateness({ projectId: "disabled" }, { enabled: false }), { wrapper });
    expect(mocks.lateness).toHaveBeenCalledOnce();
    client.clear();
  });
  it.each([
    [useDaily, mocks.daily, "Gagal menyiapkan pratinjau PDF laporan."],
    [useMonthly, mocks.monthly, "Gagal menyiapkan pratinjau PDF bulanan."],
    [useRange, mocks.range, "Gagal menyiapkan pratinjau PDF rentang tanggal."],
  ] as const)("returns PDFs and explains mutation errors", async (useHook, request, fallback) => {
    const { wrapper, client } = setup();
    const generated = { blob: new Blob(["pdf"]), fileName: "report.pdf" };
    request.mockResolvedValueOnce(generated);
    const hook = renderHook(useHook, { wrapper });
    await act(async () => { await expect(hook.result.current.run()).resolves.toBe(generated); });
    request.mockRejectedValueOnce(new Error("Unavailable"));
    await act(async () => { await expect(hook.result.current.run()).rejects.toThrow("Unavailable"); });
    expect(mocks.error).toHaveBeenLastCalledWith("Unavailable");
    request.mockRejectedValueOnce("unknown");
    await act(async () => { await expect(hook.result.current.run()).rejects.toBe("unknown"); });
    expect(mocks.error).toHaveBeenLastCalledWith(fallback);
    client.clear();
  });
  it("passes single-report identity to the PDF service", async () => {
    const { wrapper, client } = setup();
    mocks.single.mockResolvedValue({ fileName: "single.pdf" });
    const hook = renderHook(() => useFetchSingleReportPdfMutation(), { wrapper });
    await act(async () => { await hook.result.current.mutateAsync({ reportId: "r", reportNumber: "R1" }); });
    expect(mocks.single).toHaveBeenCalledWith("r", "R1");
    client.clear();
  });
});

