// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAuthGeneration, getAuthSignal } from "@/core/auth/auth-lifecycle";
import { getSiteManagerPdf } from "@/shared/api/site-manager-pdf.api";
import { saveBlob } from "@/shared/lib/download";
import { useSiteManagerPdf } from "../use-site-manager-pdf";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthGeneration: vi.fn(), getAuthSignal: vi.fn() }));
vi.mock("@/shared/api/site-manager-pdf.api", () => ({ getSiteManagerPdf: vi.fn() }));
vi.mock("@/shared/lib/download", () => ({ saveBlob: vi.fn() }));

describe("useSiteManagerPdf", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getAuthGeneration).mockReturnValue(4);
    vi.mocked(getAuthSignal).mockReturnValue(new AbortController().signal);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("downloads once, exposes pending while in flight, and saves the returned PDF", async () => {
    const blob = new Blob(["pdf"], { type: "application/pdf" });
    let resolveRequest!: (value: { blob: Blob; fileName: string }) => void;
    vi.mocked(getSiteManagerPdf).mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));
    const { result } = renderHook(() => useSiteManagerPdf("report-17", "office"));
    let request!: Promise<void>;

    act(() => { request = result.current.download(); });
    await waitFor(() => expect(result.current.pending).toBe(true));
    await act(async () => { await result.current.download(); });
    expect(getSiteManagerPdf).toHaveBeenCalledOnce();
    expect(getSiteManagerPdf).toHaveBeenCalledWith("report-17", "office", expect.any(AbortSignal));

    await act(async () => {
      resolveRequest({ blob, fileName: "daily-report.pdf" });
      await request;
    });
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(blob, "daily-report.pdf");
    expect(result.current.pending).toBe(false);
  });

  it("shows a download error only when the auth generation remains current", async () => {
    const sonner = await import("sonner");
    vi.mocked(getSiteManagerPdf).mockRejectedValueOnce(new Error("PDF tidak tersedia"));
    const { result } = renderHook(() => useSiteManagerPdf("report-18", "fields/site-manager"));

    await act(async () => { await result.current.download(); });
    expect(sonner.toast.error).toHaveBeenCalledOnce();
    expect(sonner.toast.error).toHaveBeenCalledWith("PDF tidak tersedia");
    expect(saveBlob).not.toHaveBeenCalled();

    vi.mocked(sonner.toast.error).mockClear();
    vi.mocked(getSiteManagerPdf).mockRejectedValueOnce("network error");
    await act(async () => { await result.current.download(); });
    expect(sonner.toast.error).toHaveBeenCalledWith("PDF gagal diunduh.");
  });

  it("ignores a response after the authenticated session generation changes", async () => {
    let resolveRequest!: (value: { blob: Blob; fileName: string }) => void;
    vi.mocked(getSiteManagerPdf).mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));
    const { result } = renderHook(() => useSiteManagerPdf("report-19", "office"));
    let request!: Promise<void>;

    act(() => { request = result.current.download(); });
    vi.mocked(getAuthGeneration).mockReturnValue(5);
    await act(async () => {
      resolveRequest({ blob: new Blob(["stale"]), fileName: "stale.pdf" });
      await request;
    });
    expect(saveBlob).not.toHaveBeenCalled();
    expect(result.current.pending).toBe(false);
  });

  it("suppresses stale request errors after the authenticated session changes", async () => {
    const sonner = await import("sonner");
    let rejectRequest!: (reason: Error) => void;
    vi.mocked(getSiteManagerPdf).mockReturnValue(new Promise((_, reject) => { rejectRequest = reject; }));
    const { result } = renderHook(() => useSiteManagerPdf("report-20", "office"));
    let request!: Promise<void>;

    act(() => { request = result.current.download(); });
    vi.mocked(getAuthGeneration).mockReturnValue(5);
    await act(async () => {
      rejectRequest(new Error("session changed"));
      await request;
    });
    expect(sonner.toast.error).not.toHaveBeenCalled();
    expect(result.current.pending).toBe(false);
  });
});
