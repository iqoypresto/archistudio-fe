import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PhotoQueueItem } from "../../types/photo-queue.types";
import type { PersistedReportPhoto } from "../supervisor-report-session";

const helpers = vi.hoisted(() => ({ prepare: vi.fn(), uploadBatch: vi.fn() }));
vi.mock("@/shared/lib/prepare-report-photo", () => ({ prepareReportPhotoFile: helpers.prepare }));
vi.mock("@/shared/lib/report-photo-upload", () => ({ uploadPhotoBatch: helpers.uploadBatch }));

import {
  applyQueueItemPatch,
  buildReportPhotoInputs,
  prepareCancellableReportPhoto,
  prepareRetryItem,
  removeQueueItem,
  requireQueueReselection,
  restoreReportPhotoQueue,
} from "../report-photo-queue";

const item = (overrides: Partial<PhotoQueueItem> = {}): PhotoQueueItem => ({
  id: "photo-1", fileName: "site.png", contentType: "image/png", previewUrl: "blob:old", file: new Blob(["x"]),
  status: "failed", progress: 42, caption: "Existing note", storedFileId: "stored-1", uploadSessionId: "session-1",
  takenAt: "2026-12-23T08:00:00Z", errorMessage: "retry me", ...overrides,
});

const persisted = (overrides: Partial<PersistedReportPhoto> = {}): PersistedReportPhoto => ({
  id: "saved-1", fileName: "site.png", contentType: "image/png", caption: "Caption", storedFileId: "stored-1",
  uploadSessionId: null, takenAt: null, ...overrides,
});

let originalCreateObjectUrl: PropertyDescriptor | undefined;
beforeEach(() => {
  helpers.prepare.mockReset().mockImplementation(async (file: File, _mime: string, signal?: AbortSignal) => {
    signal?.throwIfAborted();
    return { file, takenAt: "2026-12-23T08:00:00Z" };
  });
  helpers.uploadBatch.mockReset();
  originalCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, "createObjectURL");
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:prepared") });
});
afterEach(() => {
  if (originalCreateObjectUrl) Object.defineProperty(URL, "createObjectURL", originalCreateObjectUrl);
  else Reflect.deleteProperty(URL, "createObjectURL");
});

describe("report photo queue transformations", () => {
  it("patches a matching item and leaves other items unchanged", () => {
    const first = item();
    const second = item({ id: "photo-2" });

    expect(applyQueueItemPatch([first, second], first.id, { progress: 80 })).toEqual([{ ...first, progress: 80 }, second]);
    expect(applyQueueItemPatch([first], "missing", { progress: 80 })).toEqual([first]);
  });

  it("resets retry fields and removes only the requested item", () => {
    expect(prepareRetryItem([item()], "photo-1")[0]).toMatchObject({ status: "idle", progress: 0, errorMessage: null, storedFileId: null, uploadSessionId: null });
    expect(removeQueueItem([item(), item({ id: "photo-2" })], "photo-1").map((photo) => photo.id)).toEqual(["photo-2"]);
    expect(removeQueueItem([item()], "missing")).toHaveLength(1);
  });

  it("restores uploaded and missing files with the correct status and preview reset", () => {
    expect(restoreReportPhotoQueue([persisted(), persisted({ id: "missing", storedFileId: null, uploadSessionId: "unfinished" })])).toEqual([
      expect.objectContaining({ id: "saved-1", status: "uploaded", progress: 100, previewUrl: "", file: null, errorMessage: null }),
      expect.objectContaining({ id: "missing", status: "failed", progress: 0, previewUrl: "", file: null, uploadSessionId: "unfinished", errorMessage: expect.stringContaining("Pilih ulang") }),
    ]);
  });

  it("marks expired sessions for reselection depending on whether a file is still present", () => {
    const result = requireQueueReselection([item(), item({ id: "saved", file: null })]);

    expect(result[0]).toMatchObject({ status: "failed", progress: 0, storedFileId: null, errorMessage: expect.stringContaining("Tekan ulang") });
    expect(result[1]).toMatchObject({ status: "failed", progress: 0, storedFileId: null, errorMessage: expect.stringContaining("Pilih ulang") });
  });

  it("builds ordered report inputs with trimmed captions and rejects incomplete uploads", () => {
    expect(buildReportPhotoInputs([item({ caption: "  Pintu masuk  " }), item({ id: "photo-2", storedFileId: "stored-2", caption: "   " })])).toEqual([
      { storedFileId: "stored-1", caption: "Pintu masuk", sortOrder: 0, takenAt: "2026-12-23T08:00:00Z" },
      { storedFileId: "stored-2", caption: null, sortOrder: 1, takenAt: "2026-12-23T08:00:00Z" },
    ]);
    expect(() => buildReportPhotoInputs([item({ storedFileId: null })])).toThrow("Tunggu semua foto berhasil diunggah.");
  });

  it("prepares supported images and falls back to JPEG for unsupported MIME types", async () => {
    const file = new File(["image"], "new.png", { type: "image/png" });
    const controllers = new Map<string, AbortController>();

    await expect(prepareCancellableReportPhoto(file, "photo-1", controllers)).resolves.toMatchObject({
      id: "photo-1", fileName: "new.png", contentType: "image/png", previewUrl: "blob:prepared", status: "local", progress: 100,
    });
    expect(helpers.prepare).toHaveBeenCalledWith(file, "image/png", expect.any(AbortSignal));
    expect(controllers.has("photo-1")).toBe(false);

    const unsupported = new File(["doc"], "wrong.pdf", { type: "application/pdf" });
    await prepareCancellableReportPhoto(unsupported, "photo-2", controllers);
    expect(helpers.prepare).toHaveBeenLastCalledWith(unsupported, "image/jpeg", expect.any(AbortSignal));
  });

  it("clears the cancellation controller even when preparation fails", async () => {
    helpers.prepare.mockRejectedValueOnce(new Error("decode failed"));
    const controllers = new Map<string, AbortController>();

    await expect(prepareCancellableReportPhoto(new File(["x"], "x.jpg", { type: "image/jpeg" }), "failed", controllers)).rejects.toThrow("decode failed");
    expect(controllers.has("failed")).toBe(false);
  });

  it("does not let an older preparation remove a newer controller for the same item", async () => {
    const file = new File(["x"], "x.png", { type: "image/png" });
    let finishFirst: ((result: { file: File; takenAt: string | null }) => void) | undefined;
    helpers.prepare.mockImplementationOnce(() => new Promise((resolve) => { finishFirst = resolve; }));
    const controllers = new Map<string, AbortController>();

    const first = prepareCancellableReportPhoto(file, "same-id", controllers);
    const firstController = controllers.get("same-id");
    const second = prepareCancellableReportPhoto(file, "same-id", controllers);
    const secondController = controllers.get("same-id");
    expect(secondController).not.toBe(firstController);
    await second;
    expect(controllers.has("same-id")).toBe(false);

    finishFirst?.({ file, takenAt: null });
    await first;
    expect(controllers.has("same-id")).toBe(false);
  });
});
