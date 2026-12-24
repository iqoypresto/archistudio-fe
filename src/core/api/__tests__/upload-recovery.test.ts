import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uploadApi } from "../upload.api";
import { ApiError } from "../api-error";
const http = vi.hoisted(() => ({ post: vi.fn(), put: vi.fn(), get: vi.fn(), delete: vi.fn(), auth: new AbortController() }));
vi.mock("../http-client", () => ({ api: http }));
vi.mock("@/core/auth/auth-lifecycle", () => ({ getAuthSignal: () => http.auth.signal }));
const target = { purpose: "drawing" as const, projectId: "p" };
const receipt = { uploadSessionId: "s", chunkSizeBytes: 2 };
const result = { storedFileId: "f" };
const envelope = (data: unknown) => ({ data: { data } });
function upload(progress?: (n: number) => void, signal?: AbortSignal) {
  return uploadApi.uploadFile(target, new Blob(["abcd"]), "image/png", progress, undefined, undefined, signal);
}
describe("Resumable upload recovery", () => {
  beforeEach(() => {
    vi.useFakeTimers(); http.auth = new AbortController();
    http.post.mockReset().mockImplementation((path: string) => Promise.resolve(envelope(path.endsWith("/complete") ? result : receipt)));
    http.put.mockReset().mockResolvedValueOnce(envelope({ nextOffsetBytes: 2 })).mockResolvedValue(envelope({ nextOffsetBytes: 4 }));
    http.get.mockReset().mockResolvedValue(envelope({ nextOffsetBytes: 0 }));
    http.delete.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => vi.useRealTimers());
  it("chunks the file, clamps progress, names anonymous blobs, and reports completion", async () => {
    const progress = vi.fn(), created = vi.fn();
    http.put.mockReset().mockImplementation((_path: string, _chunk: Blob, options: { onUploadProgress: (e: { loaded: number }) => void; headers: Record<string, string> }) => {
      options.onUploadProgress({ loaded: 1000 });
      return Promise.resolve(envelope({ nextOffsetBytes: options.headers["Content-Range"].startsWith("bytes 0-") ? 2 : 4 }));
    });
    await expect(uploadApi.uploadFile(target, new Blob(["abcd"]), "image/png", progress, undefined, created)).resolves.toBe(result);
    expect(progress.mock.calls.map(([value]) => value)).toEqual([50, 99, 100]);
    expect(created).toHaveBeenCalledWith(receipt);
    expect(http.post.mock.calls[0][1].file.fileName).toBe("upload");
    expect(http.put.mock.calls[0][2].headers["Content-Range"]).toBe("bytes 0-1/4");
  });
  it("uses explicit filenames or file names and tolerates absent progress callbacks", async () => {
    await uploadApi.uploadFile(target, Object.assign(new Blob(["abcd"]), { name: "source.png" }), "image/png", undefined, "override.png");
    expect(http.post.mock.calls[0][1].file.fileName).toBe("override.png");
    http.put.mockReset().mockImplementation((_path: string, _chunk: Blob, options: { onUploadProgress: (event: { loaded: number }) => void }) => {
      options.onUploadProgress({ loaded: 1 }); return Promise.resolve(envelope({ nextOffsetBytes: 4 }));
    });
    await uploadApi.uploadFile(target, Object.assign(new Blob(["abcd"]), { name: "source.png" }), "image/png");
    expect(http.post.mock.calls[2][1].file.fileName).toBe("source.png");
  });
  it.each([-1, 0, 5])("cancels invalid acknowledged offset %s", async (offset) => {
    http.put.mockReset().mockResolvedValue(envelope({ nextOffsetBytes: offset }));
    http.get.mockRejectedValue(new Error("status unavailable"));
    await expect(upload()).rejects.toThrow("Offset upload tidak valid.");
    expect(http.delete).toHaveBeenCalledWith("/uploads/sessions/s");
  });
  it.each([-1, 5])("cancels impossible reconciled offset %s", async (offset) => {
    const error = new Error("broken");
    http.put.mockReset().mockRejectedValue(error);
    http.get.mockResolvedValue(envelope({ nextOffsetBytes: offset }));
    await expect(upload()).rejects.toBe(error);
  });
  it("reconciles progress after a failed chunk without resending accepted bytes", async () => {
    http.put.mockReset().mockRejectedValueOnce(new Error("lost acknowledgement")).mockResolvedValue(envelope({ nextOffsetBytes: 4 }));
    http.get.mockResolvedValue(envelope({ nextOffsetBytes: 2 }));
    await expect(upload()).resolves.toBe(result);
    expect(http.put.mock.calls[1][2].headers["Content-Range"]).toBe("bytes 2-3/4");
  });
  it("retries unchanged offsets on transient failures up to the limit", async () => {
    const error = new ApiError("NETWORK_ERROR", "Offline", 0);
    http.put.mockReset().mockRejectedValue(error);
    const promise = upload();
    const assertion = expect(promise).rejects.toBe(error);
    await vi.runAllTimersAsync(); await assertion;
    expect(http.put).toHaveBeenCalledTimes(4);
    expect(http.delete).toHaveBeenCalledOnce();
  });
  it("does not retry permanent failures and preserves errors if cancellation fails", async () => {
    const error = new ApiError("VALIDATION_ERROR", "Invalid", 422);
    http.put.mockReset().mockRejectedValue(error); http.delete.mockRejectedValue(new Error("cleanup unavailable"));
    await expect(upload()).rejects.toBe(error);
    expect(http.put).toHaveBeenCalledOnce();
  });
  it("skips reconciliation when the caller cancels", async () => {
    const controller = new AbortController(), error = new Error("aborted");
    http.put.mockReset().mockImplementation(() => { controller.abort(); return Promise.reject(error); });
    await expect(upload(undefined, controller.signal)).rejects.toBe(error);
    expect(http.get).not.toHaveBeenCalled();
  });
  it.each([new ApiError("CONFLICT", "Busy", 409), new ApiError("RATE_LIMITED", "Later", 429), new ApiError("SERVER_ERROR", "Unavailable", 503)])("retries temporary completion errors %s", async (error) => {
    let completes = 0;
    http.post.mockImplementation((path: string) => path.endsWith("/complete")
      ? ++completes < 3 ? Promise.reject(error) : Promise.resolve(envelope(result)) : Promise.resolve(envelope(receipt)));
    const promise = upload(); await vi.runAllTimersAsync();
    await expect(promise).resolves.toBe(result);
    expect(completes).toBe(3);
  });
  it("stops completion retries at the limit", async () => {
    const error = new ApiError("NETWORK_ERROR", "Offline", 0);
    http.post.mockImplementation((path: string) => path.endsWith("/complete") ? Promise.reject(error) : Promise.resolve(envelope(receipt)));
    const assertion = expect(upload()).rejects.toBe(error);
    await vi.runAllTimersAsync(); await assertion;
    expect(http.post).toHaveBeenCalledTimes(4);
  });
});
