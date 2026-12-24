// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStoredFileUrl } from "../use-stored-file-url";

const { fileApi, getCachedStoredFile, getPreviewFallbackStoredFile, retainStoredFileUrl } = vi.hoisted(() => ({
  fileApi: { getCachedEntry: vi.fn() },
  getCachedStoredFile: vi.fn(),
  getPreviewFallbackStoredFile: vi.fn(),
  retainStoredFileUrl: vi.fn(),
}));

vi.mock("@/core/api/file.api", () => ({ fileApi }));
vi.mock("@/core/api/file-cache", () => ({
  getCachedStoredFile,
  getPreviewFallbackStoredFile,
  retainStoredFileUrl,
}));

const cachedEntry = {
  blob: new Blob(["file content"]),
  objectUrl: "blob:stored-file-test",
  variant: "full" as const,
};

beforeEach(() => {
  fileApi.getCachedEntry.mockReset().mockResolvedValue(cachedEntry);
  getCachedStoredFile.mockReset().mockReturnValue(null);
  getPreviewFallbackStoredFile.mockReset().mockReturnValue(null);
  retainStoredFileUrl.mockReset().mockReturnValue(vi.fn());
});

describe("useStoredFileUrl", () => {
  it("returns an idle state without requesting when there is no path", () => {
    const { result } = renderHook(() => useStoredFileUrl(null));

    expect(result.current).toMatchObject({ src: null, isLoading: false, isError: false });
    expect(fileApi.getCachedEntry).not.toHaveBeenCalled();
  });

  it("uses the exact cached object URL and retains it", () => {
    getCachedStoredFile.mockReturnValue(cachedEntry);
    const { result } = renderHook(() => useStoredFileUrl("/files/report.pdf", { variant: "full" }));

    expect(result.current).toMatchObject({ src: "blob:stored-file-test", isLoading: false, isError: false });
    expect(fileApi.getCachedEntry).not.toHaveBeenCalled();
    expect(retainStoredFileUrl).toHaveBeenCalledWith("blob:stored-file-test");
  });

  it("uses a preview fallback while loading an exact variant", () => {
    const fallback = { ...cachedEntry, objectUrl: "blob:preview-fallback", variant: "thumb" as const };
    getPreviewFallbackStoredFile.mockReturnValue(fallback);
    const { result } = renderHook(() => useStoredFileUrl("/files/report.pdf", { variant: "full" }));

    expect(result.current).toMatchObject({ src: "blob:preview-fallback", isLoading: false, isError: false });
    expect(fileApi.getCachedEntry).toHaveBeenCalledWith("/files/report.pdf", "full");
    expect(retainStoredFileUrl).toHaveBeenCalledWith("blob:preview-fallback");
  });

  it("loads the requested variant and reports a failed request until refetched", async () => {
    fileApi.getCachedEntry.mockRejectedValueOnce(new Error("Network down"));
    const { result } = renderHook(() => useStoredFileUrl("/files/report.pdf", { variant: "thumb" }));

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current).toMatchObject({ src: null, isLoading: false, isError: true }));
    expect(fileApi.getCachedEntry).toHaveBeenCalledWith("/files/report.pdf", "thumb");

    fileApi.getCachedEntry.mockResolvedValueOnce(cachedEntry);
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current).toMatchObject({ src: "blob:stored-file-test", isLoading: false, isError: false }));
    expect(fileApi.getCachedEntry).toHaveBeenCalledTimes(2);
  });

  it("keeps only the current request result when the content path changes", async () => {
    let resolveFirst!: (entry: typeof cachedEntry) => void;
    fileApi.getCachedEntry
      .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
      .mockResolvedValueOnce({ ...cachedEntry, objectUrl: "blob:second-file" });

    const { result, rerender } = renderHook(({ path }) => useStoredFileUrl(path), {
      initialProps: { path: "/files/first.pdf" },
    });
    rerender({ path: "/files/second.pdf" });
    await waitFor(() => expect(result.current.src).toBe("blob:second-file"));

    await act(async () => resolveFirst(cachedEntry));
    expect(result.current.src).toBe("blob:second-file");
  });
});
