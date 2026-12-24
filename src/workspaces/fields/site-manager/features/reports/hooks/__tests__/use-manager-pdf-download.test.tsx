// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerPdfTransfer } from "../../api/manager-pdf.api";
import { useManagerPdfDownload } from "../use-manager-pdf-download";

const state = vi.hoisted(() => ({ generation: 1, authSignal: new AbortController().signal }));
const mocks = vi.hoisted(() => ({ api: vi.fn(), saveBlob: vi.fn(), getAuthGeneration: vi.fn(), getAuthSignal: vi.fn() }));

vi.mock("@/core/auth/auth-lifecycle", () => ({
  getAuthGeneration: mocks.getAuthGeneration,
  getAuthSignal: mocks.getAuthSignal,
}));
vi.mock("@/shared/lib/download", () => ({ saveBlob: mocks.saveBlob }));
vi.mock("../../api/manager-pdf.api", () => ({ downloadManagerReportPdf: mocks.api }));

beforeEach(() => {
  vi.clearAllMocks();
  state.generation = 1;
  state.authSignal = new AbortController().signal;
  mocks.getAuthGeneration.mockImplementation(() => state.generation);
  mocks.getAuthSignal.mockImplementation(() => state.authSignal);
});

const progress: ManagerPdfTransfer = { loaded: 25, total: 100, percentage: 25 };

describe("useManagerPdfDownload", () => {
  it("starts in confirm, publishes progress, saves the supervisor PDF, and becomes ready", async () => {
    const blob = new Blob(["pdf"], { type: "application/pdf" });
    mocks.api.mockImplementation(async (_id: string, _kind: string, _signal: AbortSignal, onProgress: (value: ManagerPdfTransfer) => void) => {
      onProgress(progress);
      return blob;
    });
    const { result } = renderHook(() => useManagerPdfDownload("report-1", "supervisor"));
    expect(result.current).toMatchObject({ state: "confirm", error: null, transfer: { loaded: 0, total: null, percentage: null } });

    await act(async () => { await result.current.download(); });
    expect(mocks.api).toHaveBeenCalledWith("report-1", "supervisor", expect.any(AbortSignal), expect.any(Function));
    expect(mocks.saveBlob).toHaveBeenCalledWith(blob, "laporan-spv-report-1.pdf");
    expect(result.current.state).toBe("ready");
    expect(result.current.transfer).toEqual({ loaded: blob.size, total: blob.size, percentage: 100 });
  });

  it("uses the site-manager filename and restores the confirm state on reset", async () => {
    const blob = new Blob(["pdf"], { type: "application/pdf" });
    mocks.api.mockResolvedValue(blob);
    const { result } = renderHook(() => useManagerPdfDownload("report-2", "site-manager"));
    await act(async () => { await result.current.download(); });
    expect(mocks.saveBlob).toHaveBeenCalledWith(blob, "laporan-sm-report-2.pdf");
    act(() => { result.current.reset(); });
    expect(result.current).toMatchObject({ state: "confirm", error: null, transfer: { loaded: 0, total: null, percentage: null } });
  });

  it("shows Error messages and the fallback for non-Error failures", async () => {
    const { result, rerender } = renderHook(() => useManagerPdfDownload("report-3", "site-manager"));
    mocks.api.mockRejectedValueOnce(new Error("PDF ditolak."));
    await act(async () => { await result.current.download(); });
    expect(result.current).toMatchObject({ state: "error", error: "PDF ditolak." });

    act(() => { result.current.reset(); });
    mocks.api.mockRejectedValueOnce("offline");
    await act(async () => { await result.current.download(); });
    expect(result.current).toMatchObject({ state: "error", error: "PDF gagal disiapkan. Silakan coba lagi." });
    rerender();
  });

  it("ignores progress and the final result after the auth generation changes", async () => {
    let resolveDownload!: (blob: Blob) => void;
    mocks.api.mockImplementation(() => new Promise<Blob>((resolve) => { resolveDownload = resolve; }));
    const { result } = renderHook(() => useManagerPdfDownload("report-4", "site-manager"));
    let first: Promise<void> | undefined;
    act(() => { first = result.current.download(); });
    const progressCallback = mocks.api.mock.calls[0]?.[3] as ((value: ManagerPdfTransfer) => void) | undefined;
    state.generation += 1;
    act(() => { progressCallback?.(progress); });
    resolveDownload(new Blob(["pdf"], { type: "application/pdf" }));
    await act(async () => { await first; });
    expect(mocks.saveBlob).not.toHaveBeenCalled();
    expect(result.current.state).toBe("pending");
    expect(result.current.transfer.loaded).toBe(0);
  });

  it("blocks duplicate downloads and cancellation aborts the request", async () => {
    let resolveDownload!: (blob: Blob) => void;
    mocks.api.mockImplementation(() => new Promise<Blob>((resolve) => { resolveDownload = resolve; }));
    const { result } = renderHook(() => useManagerPdfDownload("report-5", "site-manager"));
    let first: Promise<void> | undefined;
    act(() => { first = result.current.download(); });
    const signal = mocks.api.mock.calls[0]?.[2] as AbortSignal;
    await act(async () => { await result.current.download(); });
    expect(mocks.api).toHaveBeenCalledOnce();
    act(() => { result.current.cancel(); });
    expect(signal.aborted).toBe(true);
    resolveDownload(new Blob(["pdf"], { type: "application/pdf" }));
    await act(async () => { await first; });
    expect(mocks.saveBlob).not.toHaveBeenCalled();
  });

  it("aborts an active request on unmount", () => {
    mocks.api.mockImplementation(() => new Promise<Blob>(() => {}));
    const { result, unmount } = renderHook(() => useManagerPdfDownload("report-6", "supervisor"));
    act(() => { void result.current.download(); });
    const signal = mocks.api.mock.calls[0]?.[2] as AbortSignal;
    unmount();
    expect(signal.aborted).toBe(true);
  });
});
