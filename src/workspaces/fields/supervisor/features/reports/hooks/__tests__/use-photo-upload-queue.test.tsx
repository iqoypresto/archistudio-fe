// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PhotoQueueItem } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";
import { usePhotoUploadQueue } from "../use-photo-upload-queue";

const mocks = vi.hoisted(() => ({
  uploadReportPhotoFile: vi.fn(),
  cancelSession: vi.fn(),
  prepareCancellableReportPhoto: vi.fn(),
  getAuthGeneration: vi.fn(),
  getAuthSignal: vi.fn(),
  registerAuthSessionCleanup: vi.fn(),
  authCleanup: undefined as (() => void) | undefined,
  unregisterAuthCleanup: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/shared/lib/report-photo-upload", async () => {
  const actual = await vi.importActual<typeof import("@/shared/lib/report-photo-upload")>("@/shared/lib/report-photo-upload");
  return { ...actual, uploadReportPhotoFile: mocks.uploadReportPhotoFile };
});
vi.mock("@/core/api/upload.api", () => ({ uploadApi: { cancelSession: mocks.cancelSession } }));
vi.mock("@/core/auth/auth-lifecycle", () => ({
  getAuthGeneration: mocks.getAuthGeneration,
  getAuthSignal: mocks.getAuthSignal,
}));
vi.mock("@/core/auth/auth.store", () => ({ registerAuthSessionCleanup: mocks.registerAuthSessionCleanup }));
vi.mock("sonner", () => ({ toast: { error: mocks.toastError } }));
vi.mock("@/workspaces/fields/supervisor/features/reports/lib/report-photo-queue", async () => {
  const actual = await vi.importActual<typeof import("@/workspaces/fields/supervisor/features/reports/lib/report-photo-queue")>(
    "@/workspaces/fields/supervisor/features/reports/lib/report-photo-queue",
  );
  return { ...actual, prepareCancellableReportPhoto: mocks.prepareCancellableReportPhoto };
});

const objectUrlDescriptors = {
  create: Object.getOwnPropertyDescriptor(URL, "createObjectURL"),
  revoke: Object.getOwnPropertyDescriptor(URL, "revokeObjectURL"),
};
let nextPreviewId = 0;
let createObjectUrl: ReturnType<typeof vi.fn>;
let revokeObjectUrl: ReturnType<typeof vi.fn>;

function makeFile(name = "progress.jpg", type = "image/jpeg") {
  return new File(["image bytes"], name, { type });
}

function preparedItem(file: File, id: string, overrides: Partial<PhotoQueueItem> = {}): PhotoQueueItem {
  return {
    id,
    fileName: file.name,
    contentType: file.type as PhotoQueueItem["contentType"],
    previewUrl: `blob:prepared-${id}`,
    file,
    status: "local",
    progress: 100,
    caption: "",
    storedFileId: null,
    uploadSessionId: null,
    takenAt: null,
    errorMessage: null,
    ...overrides,
  };
}

async function addOne(result: { current: ReturnType<typeof usePhotoUploadQueue> }, file = makeFile()) {
  let added: PhotoQueueItem[] = [];
  await act(async () => { added = await result.current.addFiles([file]); });
  return { item: result.current.items[0]!, added };
}

beforeEach(() => {
  nextPreviewId = 0;
  createObjectUrl = vi.fn(() => `blob:pending-${++nextPreviewId}`);
  revokeObjectUrl = vi.fn();
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectUrl });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectUrl });

  mocks.uploadReportPhotoFile.mockReset().mockResolvedValue({
    storedFileId: "stored-photo-1",
    uploadSessionId: "upload-session-1",
  });
  mocks.cancelSession.mockReset().mockResolvedValue(undefined);
  mocks.prepareCancellableReportPhoto.mockReset().mockImplementation(async (file: File, id: string) => preparedItem(file, id));
  mocks.getAuthGeneration.mockReset().mockReturnValue(1);
  mocks.getAuthSignal.mockReset().mockImplementation(() => new AbortController().signal);
  mocks.authCleanup = undefined;
  mocks.unregisterAuthCleanup.mockReset();
  mocks.registerAuthSessionCleanup.mockReset().mockImplementation((cleanup: () => void) => {
    mocks.authCleanup = cleanup;
    return mocks.unregisterAuthCleanup;
  });
  mocks.toastError.mockReset();
});

afterEach(() => {
  if (objectUrlDescriptors.create) Object.defineProperty(URL, "createObjectURL", objectUrlDescriptors.create);
  else Reflect.deleteProperty(URL, "createObjectURL");
  if (objectUrlDescriptors.revoke) Object.defineProperty(URL, "revokeObjectURL", objectUrlDescriptors.revoke);
  else Reflect.deleteProperty(URL, "revokeObjectURL");
});

describe("usePhotoUploadQueue", () => {
  it("returns empty inputs without errors and rejects unsupported or over-limit selections", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-1", reportDate: "2026-12-01" }));

    await expect(result.current.addFiles([])).resolves.toEqual([]);
    await expect(result.current.addFiles([makeFile("contract.pdf", "application/pdf")])).resolves.toEqual([]);
    await expect(result.current.addFiles(Array.from({ length: 16 }, () => makeFile()))).resolves.toEqual([]);

    expect(result.current.items).toEqual([]);
    expect(mocks.toastError).toHaveBeenCalledTimes(2);
    expect(mocks.prepareCancellableReportPhoto).not.toHaveBeenCalled();
    expect(createObjectUrl).not.toHaveBeenCalled();
  });

  it("adds each selected file as a separate queue entry and removes its temporary preview after preparation", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-1", reportDate: "2026-12-01" }));
    const sameFile = makeFile("same-photo.jpg");
    let added: PhotoQueueItem[] = [];

    await act(async () => { added = await result.current.addFiles([sameFile, sameFile]); });

    expect(added).toHaveLength(2);
    expect(new Set(added.map((item) => item.id)).size).toBe(2);
    expect(result.current.items.map((item) => item.status)).toEqual(["local", "local"]);
    expect(result.current.submitReadiness).toMatchObject({ ready: false });
    expect(createObjectUrl).toHaveBeenCalledTimes(2);
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:pending-1");
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:pending-2");
  });

  it("marks preparation failures and can prepare and upload the failed item on retry", async () => {
    mocks.prepareCancellableReportPhoto
      .mockRejectedValueOnce(new Error("Compression failed"))
      .mockImplementationOnce(async (file: File, id: string) => preparedItem(file, id));
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-2", reportDate: "2026-12-02" }));
    const { item } = await addOne(result);

    expect(item.status).toBe("failed");
    expect(item.errorMessage).toBe("Gagal menyiapkan foto.");
    await act(async () => result.current.retryPhoto(item.id, "report-session"));

    expect(mocks.uploadReportPhotoFile).toHaveBeenCalledOnce();
    expect(result.current.items[0]).toMatchObject({ status: "uploaded", storedFileId: "stored-photo-1", progress: 100 });
  });

  it("reports upload progress and session changes before marking a successful upload ready", async () => {
    mocks.uploadReportPhotoFile.mockImplementationOnce(async (_target, _file, _mime, _name, _previous, callbacks) => {
      callbacks.progress(62);
      callbacks.session("session-current");
      return { storedFileId: "stored-photo-9", uploadSessionId: "session-current" };
    });
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-9", reportDate: "2026-12-09" }));
    await addOne(result, makeFile("handover.png", "image/png"));
    let uploaded: PhotoQueueItem[] | null = null;

    await act(async () => { uploaded = await result.current.uploadItems(result.current.items, "report-session"); });

    expect(mocks.uploadReportPhotoFile).toHaveBeenCalledWith(
      { reportSessionId: "report-session", areaId: "area-9", reportDate: "2026-12-09", photoOrder: 1 },
      expect.any(File),
      "image/png",
      "handover.png",
      null,
      expect.objectContaining({ progress: expect.any(Function), session: expect.any(Function) }),
      expect.any(AbortSignal),
    );
    expect(uploaded?.[0]).toMatchObject({ status: "uploaded", progress: 100, storedFileId: "stored-photo-9", uploadSessionId: "session-current" });
    expect(result.current.submitReadiness).toEqual({ ready: true });
  });

  it("keeps upload errors retryable and marks a canceled upload as failed", async () => {
    mocks.uploadReportPhotoFile.mockRejectedValueOnce(new Error("Server unavailable"));
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-3", reportDate: "2026-12-03" }));
    const { item } = await addOne(result);
    let firstResult: PhotoQueueItem[] | null = [];
    await act(async () => { firstResult = await result.current.uploadItems([item], "report-session"); });

    expect(firstResult).toBeNull();
    expect(result.current.items[0]).toMatchObject({ status: "failed", errorMessage: "Server unavailable" });

    mocks.uploadReportPhotoFile.mockImplementationOnce((_target, _file, _mime, _name, _previous, _callbacks, signal) => new Promise((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    const controller = new AbortController();
    const retrying = result.current.uploadItems(result.current.items, "report-session", controller.signal);
    await waitFor(() => expect(mocks.uploadReportPhotoFile).toHaveBeenCalledTimes(2));
    controller.abort();
    let abortedResult: PhotoQueueItem[] | null = [];
    await act(async () => { abortedResult = await retrying; });

    expect(abortedResult).toBeNull();
    expect(result.current.items[0]).toMatchObject({
      status: "failed",
      progress: 0,
      errorMessage: "Unggahan dibatalkan. Anda dapat mencoba lagi.",
    });
  });

  it("uses a fallback message for non-Error upload failures", async () => {
    mocks.uploadReportPhotoFile.mockRejectedValueOnce("network failure");
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-13", reportDate: "2026-12-13" }));
    const { item } = await addOne(result);

    await act(async () => { await result.current.uploadItems([item], "report-session"); });
    expect(result.current.items[0]).toMatchObject({ status: "failed", errorMessage: "Gagal mengunggah foto." });
  });

  it("removes a file after canceling its upload session and preserves it when cancel fails", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-4", reportDate: "2026-12-04" }));
    const first = await addOne(result);
    act(() => result.current.updateCaption(first.item.id, "Caption"));
    act(() => result.current.restoreItems([{
      id: first.item.id,
      fileName: first.item.fileName,
      contentType: first.item.contentType,
      caption: "Caption",
      storedFileId: null,
      uploadSessionId: "upload-session-current",
      takenAt: null,
    }]));

    mocks.cancelSession.mockRejectedValueOnce(new Error("Cannot cancel"));
    await act(async () => result.current.removePhoto(first.item.id));
    expect(result.current.items).toHaveLength(1);
    expect(mocks.toastError).toHaveBeenCalledWith("File belum dapat dilepas dari sesi laporan. Coba hapus lagi.");

    mocks.cancelSession.mockResolvedValueOnce(undefined);
    await act(async () => result.current.removePhoto(first.item.id));
    expect(result.current.items).toEqual([]);
    expect(mocks.cancelSession).toHaveBeenCalledWith("upload-session-current");
  });

  it("restores saved entries, marks missing files for reselection, and clears the queue", () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-5", reportDate: "2026-12-05" }));
    act(() => result.current.restoreItems([
      { id: "saved-uploaded", fileName: "done.jpg", contentType: "image/jpeg", caption: "Done", storedFileId: "stored-1", uploadSessionId: "session-1", takenAt: null },
      { id: "saved-local", fileName: "missing.jpg", contentType: "image/jpeg", caption: "Missing", storedFileId: null, uploadSessionId: null, takenAt: null },
    ]));

    expect(result.current.items.map((item) => item.status)).toEqual(["uploaded", "failed"]);
    expect(result.current.submitReadiness.ready).toBe(false);

    act(() => result.current.requireReselection());
    expect(result.current.items.every((item) => item.status === "failed")).toBe(true);
    expect(result.current.items[0]?.errorMessage).toContain("Pilih ulang foto ini");

    act(() => result.current.restoreItems([]));
    expect(result.current.items).toEqual([]);
    expect(result.current.submitReadiness.ready).toBe(false);
  });

  it("replaces a file, cancels its previous session, and preserves its caption", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-6", reportDate: "2026-12-06" }));
    const { item } = await addOne(result, makeFile("initial.jpg"));
    act(() => result.current.updateCaption(item.id, "Keep this caption"));
    await act(async () => { await result.current.uploadItems(result.current.items, "report-session"); });
    const previousPreview = result.current.items[0]!.previewUrl;

    const replacement = makeFile("replacement.png", "image/png");
    mocks.cancelSession.mockRejectedValueOnce(new Error("old upload session already expired"));
    await act(async () => { await result.current.replacePhotoFile(item.id, replacement); });

    expect(mocks.cancelSession).toHaveBeenCalledWith("upload-session-1");
    expect(mocks.toastError).not.toHaveBeenCalled();
    expect(result.current.items[0]).toMatchObject({
      fileName: "replacement.png", contentType: "image/png", file: replacement, status: "local", caption: "Keep this caption",
      storedFileId: null, uploadSessionId: null, progress: 100,
    });
    expect(revokeObjectUrl).toHaveBeenCalledWith(previousPreview);
  });

  it("replaces a restored photo without revoking a non-blob previous preview", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-14", reportDate: "2026-12-14" }));
    act(() => result.current.restoreItems([{
      id: "restored-photo", fileName: "restored.jpg", contentType: "image/jpeg", caption: "Restored caption",
      storedFileId: null, uploadSessionId: null, takenAt: null,
    }]));
    const replacement = makeFile("selected-again.jpg");

    await act(async () => { await result.current.replacePhotoFile("restored-photo", replacement); });
    expect(result.current.items[0]).toMatchObject({ file: replacement, status: "local", caption: "Restored caption" });
    expect(revokeObjectUrl).not.toHaveBeenCalledWith("");
    expect(createObjectUrl).toHaveBeenCalledOnce();
  });

  it("ignores a replacement for a missing id and rejects unsupported replacement files", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-7", reportDate: "2026-12-07" }));
    const { item } = await addOne(result);
    const before = result.current.items[0];
    mocks.prepareCancellableReportPhoto.mockClear();

    await act(async () => { await result.current.replacePhotoFile("missing-id", makeFile("other.jpg")); });
    await act(async () => { await result.current.replacePhotoFile(item.id, makeFile("unsupported.pdf", "application/pdf")); });

    expect(result.current.items[0]).toEqual(before);
    expect(mocks.prepareCancellableReportPhoto).not.toHaveBeenCalled();
    expect(mocks.toastError).toHaveBeenCalledOnce();
    expect(createObjectUrl).toHaveBeenCalledOnce();
  });

  it("marks replacement compression failures and stops a failed retry before upload", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-8", reportDate: "2026-12-08" }));
    const { item } = await addOne(result);
    mocks.prepareCancellableReportPhoto.mockRejectedValueOnce(new Error("replacement failed"));
    await act(async () => { await result.current.replacePhotoFile(item.id, makeFile("bad-replacement.jpg")); });
    expect(result.current.items[0]).toMatchObject({ status: "failed", progress: 0, errorMessage: "Gagal menyiapkan foto." });

    mocks.prepareCancellableReportPhoto.mockRejectedValueOnce(new Error("retry failed"));
    await act(async () => { await result.current.retryPhoto(item.id, "report-session"); });
    expect(result.current.items[0]).toMatchObject({ status: "failed", errorMessage: "Gagal menyiapkan foto." });
    expect(mocks.uploadReportPhotoFile).not.toHaveBeenCalled();
  });

  it("uploads a prepared local file on retry and skips retry for a restored fileless item", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-15", reportDate: "2026-12-15" }));
    const { item } = await addOne(result);
    mocks.prepareCancellableReportPhoto.mockClear();
    await act(async () => { await result.current.retryPhoto(item.id, "retry-session"); });
    expect(mocks.prepareCancellableReportPhoto).not.toHaveBeenCalled();
    expect(mocks.uploadReportPhotoFile).toHaveBeenCalledOnce();

    act(() => result.current.restoreItems([{
      id: "missing-file", fileName: "missing.jpg", contentType: "image/jpeg", caption: "", storedFileId: null, uploadSessionId: null, takenAt: null,
    }]));
    await act(async () => { await result.current.retryPhoto("missing-file", "retry-session"); });
    expect(mocks.uploadReportPhotoFile).toHaveBeenCalledOnce();
    expect(result.current.items[0]).toMatchObject({ file: null, status: "failed" });
  });

  it("does not upload already stored files or entries without a local file", async () => {
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-9", reportDate: "2026-12-09" }));
    const stored = preparedItem(makeFile("stored.jpg"), "stored-id", { storedFileId: "already-stored", status: "uploaded" });
    const missingFile = preparedItem(makeFile("missing.jpg"), "missing-id", { file: null, storedFileId: null });
    let batch: PhotoQueueItem[] | null = [];
    await act(async () => { batch = await result.current.uploadItems([stored, missingFile], "report-session"); });
    expect(batch).toBeNull();
    expect(mocks.uploadReportPhotoFile).not.toHaveBeenCalled();
  });

  it("cancels preparation when removing an in-flight photo", async () => {
    let preparationSignal: AbortSignal | undefined;
    mocks.prepareCancellableReportPhoto.mockImplementationOnce((_file: File, id: string, controllers: Map<string, AbortController>) => new Promise((_resolve, reject) => {
      const controller = new AbortController();
      preparationSignal = controller.signal;
      controllers.set(id, controller);
      controller.signal.addEventListener("abort", () => reject(new DOMException("Canceled", "AbortError")), { once: true });
    }));
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-10", reportDate: "2026-12-10" }));
    let addTask!: Promise<PhotoQueueItem[]>;
    act(() => { addTask = result.current.addFiles([makeFile("in-flight.jpg")]); });
    await waitFor(() => expect(result.current.items).toHaveLength(1));
    const id = result.current.items[0]!.id;

    await act(async () => { await result.current.removePhoto(id); });
    await act(async () => { await addTask; });
    expect(preparationSignal?.aborted).toBe(true);
    expect(result.current.items).toEqual([]);
  });

  it("aborts active compression on auth cleanup and unmount", async () => {
    let preparationSignal: AbortSignal | undefined;
    mocks.prepareCancellableReportPhoto.mockImplementationOnce((_file: File, id: string, controllers: Map<string, AbortController>) => new Promise((_resolve, reject) => {
      const controller = new AbortController();
      preparationSignal = controller.signal;
      controllers.set(id, controller);
      controller.signal.addEventListener("abort", () => reject(new DOMException("Session ended", "AbortError")), { once: true });
    }));
    const { result, unmount } = renderHook(() => usePhotoUploadQueue({ areaId: "area-17", reportDate: "2026-12-17" }));
    let addTask!: Promise<PhotoQueueItem[]>;
    act(() => { addTask = result.current.addFiles([makeFile("compressing.jpg")]); });
    await waitFor(() => expect(result.current.items).toHaveLength(1));

    act(() => mocks.authCleanup?.());
    expect(preparationSignal?.aborted).toBe(true);
    await act(async () => { await addTask; });
    unmount();
    expect(preparationSignal?.aborted).toBe(true);
  });

  it("clears temporary queue files on auth cleanup and unregisters on unmount", async () => {
    const { result, unmount } = renderHook(() => usePhotoUploadQueue({ areaId: "area-11", reportDate: "2026-12-11" }));
    const { item } = await addOne(result);
    mocks.prepareCancellableReportPhoto.mockImplementationOnce(async (file: File, id: string) => preparedItem(file, id, { previewUrl: "https://preview.example/photo.jpg" }));
    await act(async () => { await result.current.addFiles([makeFile("remote-preview.jpg")]); });
    const remotePreview = result.current.items[1]!.previewUrl;
    expect(mocks.authCleanup).toEqual(expect.any(Function));

    act(() => mocks.authCleanup?.());
    expect(result.current.items).toEqual([]);
    expect(revokeObjectUrl).toHaveBeenCalledWith(item.previewUrl);
    expect(revokeObjectUrl).not.toHaveBeenCalledWith(remotePreview);
    unmount();
    expect(mocks.unregisterAuthCleanup).toHaveBeenCalledOnce();
  });

  it("ignores queue updates after the auth generation changes and retries preparation without a session", async () => {
    mocks.prepareCancellableReportPhoto.mockRejectedValueOnce(new Error("first preparation failed"));
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-12", reportDate: "2026-12-12" }));
    const { item } = await addOne(result);
    mocks.prepareCancellableReportPhoto.mockImplementationOnce(async (file: File, id: string) => preparedItem(file, id));
    await act(async () => { await result.current.retryPhoto(item.id); });
    expect(result.current.items[0]).toMatchObject({ status: "local", errorMessage: null });
    expect(mocks.uploadReportPhotoFile).not.toHaveBeenCalled();

    mocks.getAuthGeneration.mockReturnValue(2);
    act(() => result.current.updateCaption(item.id, "Must not update after auth switch"));
    expect(result.current.items[0]?.caption).toBe("");
  });

  it("does not revoke a non-blob preview when retry preparation succeeds", async () => {
    createObjectUrl.mockReturnValueOnce("data:pending-preview");
    mocks.prepareCancellableReportPhoto.mockRejectedValueOnce(new Error("first attempt failed"));
    const { result } = renderHook(() => usePhotoUploadQueue({ areaId: "area-16", reportDate: "2026-12-16" }));
    const { item } = await addOne(result);
    expect(item.previewUrl).toBe("data:pending-preview");
    mocks.prepareCancellableReportPhoto.mockImplementationOnce(async (file: File, id: string) => preparedItem(file, id));

    await act(async () => { await result.current.retryPhoto(item.id); });
    expect(result.current.items[0]?.status).toBe("local");
    expect(revokeObjectUrl).not.toHaveBeenCalledWith("data:pending-preview");
  });
});
