import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadManagerReportPdf } from "../manager-pdf.api";
import { managerSessionApi } from "../manager-session.api";

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: mocks.get, post: mocks.post, delete: mocks.delete } }));

describe("downloadManagerReportPdf", () => {
  beforeEach(() => vi.clearAllMocks());

  it("downloads the supervisor PDF and normalizes progress to 100 percent", async () => {
    const blob = new Blob(["pdf"], { type: "application/pdf" });
    const signal = new AbortController().signal;
    const onProgress = vi.fn();
    mocks.get.mockImplementation((_path: string, config: { onDownloadProgress: (event: { loaded: number; total: number }) => void }) => {
      config.onDownloadProgress({ loaded: 80, total: 50 });
      return Promise.resolve({ data: blob });
    });

    await expect(downloadManagerReportPdf("report/1", "supervisor", signal, onProgress)).resolves.toBe(blob);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/supervisor-reports/report%2F1/pdf", expect.objectContaining({ responseType: "blob", signal, timeout: 60_000 }));
    expect(onProgress).toHaveBeenCalledWith({ loaded: 80, total: 50, percentage: 100 });
  });

  it("reports unknown totals and rejects a non-PDF response", async () => {
    const blob = new Blob(["data"], { type: "application/octet-stream" });
    const onProgress = vi.fn();
    mocks.get.mockImplementation((_path: string, config: { onDownloadProgress: (event: { loaded: number; total?: number }) => void }) => {
      config.onDownloadProgress({ loaded: 12, total: 0 });
      return Promise.resolve({ data: blob });
    });

    await expect(downloadManagerReportPdf("report-2", "site-manager", new AbortController().signal, onProgress)).rejects.toThrow("PDF belum dapat dibuat. Silakan coba lagi.");
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/reports/report-2/pdf", expect.any(Object));
    expect(onProgress).toHaveBeenCalledWith({ loaded: 12, total: null, percentage: null });
  });
});

describe("managerSessionApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gets form context and initializes a scoped upload session", async () => {
    const signal = new AbortController().signal;
    const context = { area: { id: "area-1", name: "Area Barat" }, canCreate: true };
    const session = { sessionId: "session-1", status: "OPEN" };
    mocks.get.mockResolvedValue({ data: { success: true, message: "ok", data: context } });
    mocks.post.mockResolvedValue({ data: { success: true, message: "created", data: session } });
    const input = { type: "WEEKLY" as const, areaId: "area-1", weekStart: "2026-12-21" };

    await expect(managerSessionApi.context(input, signal)).resolves.toBe(context);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/reports/form-context", { params: input, signal });
    await expect(managerSessionApi.initialize("report-1", input, signal)).resolves.toBe(session);
    expect(mocks.post).toHaveBeenCalledWith("/fields/site-manager/reports/upload-sessions", { reportId: "report-1", ...input }, { signal });
  });

  it("gets session status and cancels an upload", async () => {
    const status = { status: "OPEN", reportId: "report-1", files: [{ id: "file-1" }] };
    mocks.get.mockResolvedValue({ data: { success: true, message: "ok", data: status } });
    mocks.delete.mockResolvedValue({});

    await expect(managerSessionApi.status("session-1")).resolves.toBe(status);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/reports/upload-sessions/session-1/status", { signal: undefined });
    await expect(managerSessionApi.cancel("session-1")).resolves.toBeUndefined();
    expect(mocks.delete).toHaveBeenCalledWith("/fields/site-manager/reports/upload-sessions/session-1");
  });
});
