import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearStoredFileCache,
  getCachedStoredFile,
  getPreviewFallbackStoredFile,
  loadStoredFile,
  retainStoredFileUrl,
} from "../file-cache";

function stubObjectUrlApi() {
  let nextUrl = 0;
  const createObjectURL = vi.fn(() => `blob:stored-${++nextUrl}`);
  const revokeObjectURL = vi.fn();
  vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
  return { createObjectURL, revokeObjectURL };
}

afterEach(() => {
  clearStoredFileCache();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("stored file cache lifecycle", () => {
  it("loads without object URL APIs and still caches the blob", async () => {
    vi.stubGlobal("URL", undefined);
    const blob = new Blob(["photo"]);

    await expect(loadStoredFile("/files/no-url", "full", async () => blob)).resolves.toMatchObject({ blob, objectUrl: "", variant: "full" });
    expect(getCachedStoredFile("/files/no-url")).toMatchObject({ blob, objectUrl: "" });
    expect(retainStoredFileUrl("unknown-url")).not.toThrow();
  });

  it("returns null when neither requested nor fallback entries are cached", async () => {
    expect(getCachedStoredFile("/files/missing", "thumb")).toBeNull();
    expect(getCachedStoredFile("/files/missing", "full")).toBeNull();
    expect(getPreviewFallbackStoredFile("/files/missing", "thumb")).toBeNull();
    expect(getPreviewFallbackStoredFile("/files/missing", "full")).toBeNull();
  });

  it("skips revoke when that browser API is absent", async () => {
    const createObjectURL = vi.fn(() => "blob:without-revoke");
    vi.stubGlobal("URL", { createObjectURL });
    const entry = await loadStoredFile("/files/no-revoke", "full", async () => new Blob(["photo"]));

    expect(entry.objectUrl).toBe("blob:without-revoke");
    clearStoredFileCache();
    expect(getCachedStoredFile("/files/no-revoke")).toBeNull();
  });

  it("allows a retained entry to release after the cache is cleared", async () => {
    const { revokeObjectURL } = stubObjectUrlApi();
    const entry = await loadStoredFile("/files/retained", "full", async () => new Blob(["photo"]));
    const release = retainStoredFileUrl(entry.objectUrl);

    clearStoredFileCache();
    expect(() => release()).not.toThrow();
    expect(revokeObjectURL).toHaveBeenCalledWith(entry.objectUrl);
  });

  it("clears a failed in-flight request so a later retry can succeed", async () => {
    const { createObjectURL } = stubObjectUrlApi();
    const failure = new Error("network error");
    const fetcher = vi.fn().mockRejectedValueOnce(failure).mockResolvedValueOnce(new Blob(["retry"]));

    await expect(loadStoredFile("/files/retry", "full", fetcher)).rejects.toBe(failure);
    const result = await loadStoredFile("/files/retry", "full", fetcher);

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(result.objectUrl).toBe("blob:stored-1");
    expect(createObjectURL).toHaveBeenCalledOnce();
  });

  it("keeps retained entries during LRU eviction and releases evicted URLs once", async () => {
    vi.useFakeTimers();
    const { revokeObjectURL } = stubObjectUrlApi();
    for (let index = 0; index < 120; index += 1) {
      await loadStoredFile(`/files/${index}`, "full", async () => new Blob([String(index)]));
    }
    const retained = getCachedStoredFile("/files/0");
    const release = retainStoredFileUrl(retained?.objectUrl ?? "");
    await vi.advanceTimersByTimeAsync(1_001);

    await loadStoredFile("/files/new", "full", async () => new Blob(["new"]));

    expect(getCachedStoredFile("/files/0")).toBe(retained);
    expect(getCachedStoredFile("/files/1")).toBeNull();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:stored-2");
    release();
    release();
    expect(revokeObjectURL).not.toHaveBeenCalledWith(retained?.objectUrl);
  });

  it("evicts by byte budget and waits out the short pending protection window", async () => {
    vi.useFakeTimers();
    stubObjectUrlApi();
    const sixMiB = new Uint8Array(6 * 1024 * 1024);
    for (let index = 0; index < 10; index += 1) {
      await loadStoredFile(`/files/large-${index}`, "full", async () => new Blob([sixMiB]));
    }
    await loadStoredFile("/files/large-10", "full", async () => new Blob([sixMiB]));
    expect(getCachedStoredFile("/files/large-0")).not.toBeNull();

    await vi.advanceTimersByTimeAsync(1_001);
    await loadStoredFile("/files/large-11", "full", async () => new Blob([sixMiB]));

    expect(getCachedStoredFile("/files/large-0")).not.toBeNull();
    expect(getCachedStoredFile("/files/large-1")).toBeNull();
    expect(getCachedStoredFile("/files/large-11")).not.toBeNull();
  });
});
