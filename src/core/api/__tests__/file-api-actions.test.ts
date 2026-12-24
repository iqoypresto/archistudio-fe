// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  buildStoredFilePath: vi.fn((path: string, variant: string) => variant === "thumb" ? `${path}?variant=thumb` : path),
  loadStoredFile: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/core/api/http-client", () => ({ api: { get: mocks.get } }));
vi.mock("../file-cache", () => ({
  buildStoredFilePath: mocks.buildStoredFilePath,
  loadStoredFile: mocks.loadStoredFile,
}));
vi.mock("sonner", () => ({ toast: { error: mocks.toastError } }));

import { fileApi } from "../file.api";

const cached = (blob: Blob) => ({ blob, objectUrl: "blob:cached", variant: "full" as const });
let createObjectUrl: ReturnType<typeof vi.fn>;
let revokeObjectUrl: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  createObjectUrl = vi.fn(() => "blob:opened");
  revokeObjectUrl = vi.fn();
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectUrl });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectUrl });
  vi.spyOn(window, "setTimeout").mockImplementation(((handler: TimerHandler) => {
    if (typeof handler === "function") handler();
    return 1;
  }) as typeof window.setTimeout);
});

afterEach(() => vi.restoreAllMocks());

describe("file API content actions", () => {
  it("builds the requested content path and returns the Blob response", async () => {
    const blob = new Blob(["bytes"]);
    mocks.buildStoredFilePath.mockReturnValueOnce("/stored/1?variant=thumb");
    mocks.get.mockResolvedValueOnce({ data: blob });

    await expect(fileApi.getContent("/stored/1", "thumb")).resolves.toBe(blob);
    expect(mocks.buildStoredFilePath).toHaveBeenCalledWith("/stored/1", "thumb");
    expect(mocks.get).toHaveBeenCalledWith("/stored/1?variant=thumb", {
      responseType: "blob",
      timeout: 60_000,
    });
  });

  it("opens cached content in the pending tab and revokes the temporary URL", async () => {
    const tab = { location: { href: "" }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    vi.spyOn(fileApi, "getCachedEntry").mockResolvedValueOnce(cached(new Blob(["file"])));

    await fileApi.openContent("/stored/2/content");

    expect(tab.location.href).toBe("blob:opened");
    expect(tab.close).not.toHaveBeenCalled();
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:opened");
  });

  it("downloads opened content when a popup is blocked", async () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    vi.spyOn(fileApi, "getCachedEntry").mockResolvedValueOnce(cached(new Blob(["file"])));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    await fileApi.openContent("/stored/3/content");

    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:opened");
    expect(mocks.toastError).not.toHaveBeenCalled();
  });

  it("closes the pending tab and shows an error when open fails", async () => {
    const tab = { location: { href: "" }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(tab as unknown as Window);
    vi.spyOn(fileApi, "getCachedEntry").mockRejectedValueOnce(new Error("load failed"));

    await fileApi.openContent("/stored/4/content");

    expect(tab.close).toHaveBeenCalledOnce();
    expect(mocks.toastError).toHaveBeenCalledWith("Gagal membuka file. Coba lagi.");
  });

  it("downloads with the requested filename and reports download errors", async () => {
    vi.spyOn(fileApi, "getCachedEntry").mockResolvedValueOnce(cached(new Blob(["file"])));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    await fileApi.downloadContent("/stored/5/content", "report.pdf");

    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:opened");

    vi.spyOn(fileApi, "getCachedEntry").mockRejectedValueOnce(new Error("download failed"));
    await fileApi.downloadContent("/stored/6/content", "missing.pdf");
    expect(mocks.toastError).toHaveBeenCalledWith("Gagal mengunduh file. Coba lagi.");
  });
});
