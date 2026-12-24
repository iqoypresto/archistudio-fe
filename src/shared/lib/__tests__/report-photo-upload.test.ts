import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UploadSessionReceipt } from "@/core/api/upload.types";

const uploadApi = vi.hoisted(() => ({ cancelSession: vi.fn(), uploadFile: vi.fn() }));
vi.mock("@/core/api/upload.api", () => ({ uploadApi }));

import { uploadPhotoBatch, uploadReportPhotoFile } from "../report-photo-upload";

const target = { purpose: "report-photo" as const, reportId: "report-1" };
const receipt: UploadSessionReceipt = {
  storedFileId: "stored-1", uploadSessionId: "session-1", chunkSizeBytes: 1024,
  expiresAt: "2026-12-23T09:00:00.000Z", fileName: "photo.jpg", contentType: "image/jpeg", fileSizeBytes: 5,
};

beforeEach(() => {
  uploadApi.cancelSession.mockReset().mockResolvedValue(undefined);
  uploadApi.uploadFile.mockReset().mockResolvedValue({ storedFileId: "stored-1" });
});

describe("uploadReportPhotoFile", () => {
  it("cancels the previous session, forwards progress and persists the new receipt", async () => {
    uploadApi.uploadFile.mockImplementationOnce(async (_target, _file, _mime, progress, _name, onSession) => {
      progress(40);
      onSession(receipt);
      return { storedFileId: "stored-1" };
    });
    const progress = vi.fn();
    const session = vi.fn();
    const file = new Blob(["photo"], { type: "image/jpeg" });

    await uploadReportPhotoFile(target, file, "image/jpeg", "photo.jpg", "old-session", { progress, session });

    expect(uploadApi.cancelSession).toHaveBeenCalledWith("old-session");
    expect(uploadApi.uploadFile).toHaveBeenCalledWith(target, file, "image/jpeg", progress, "photo.jpg", expect.any(Function), undefined);
    expect(progress).toHaveBeenCalledWith(40);
    expect(session).toHaveBeenCalledWith("session-1");
  });

  it("does not start a replacement when cancelling the prior session fails", async () => {
    uploadApi.cancelSession.mockRejectedValueOnce(new Error("cancel failed"));

    await expect(uploadReportPhotoFile(target, new Blob(["x"]), "image/jpeg", "x.jpg", "old", {
      progress: vi.fn(), session: vi.fn(),
    })).rejects.toThrow("cancel failed");
    expect(uploadApi.uploadFile).not.toHaveBeenCalled();
  });

  it("rejects an already-aborted operation before cancelling or uploading", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(uploadReportPhotoFile(target, new Blob(["x"]), "image/jpeg", "x.jpg", "old", {
      progress: vi.fn(), session: vi.fn(),
    }, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(uploadApi.cancelSession).not.toHaveBeenCalled();
    expect(uploadApi.uploadFile).not.toHaveBeenCalled();
  });
});

describe("uploadPhotoBatch", () => {
  it("uses at most two workers and returns results in input order", async () => {
    const items = ["one", "two", "three", "four"];
    const started: string[] = [];
    let active = 0;
    let maxActive = 0;
    const result = await uploadPhotoBatch(items, async (item) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      started.push(item);
      await Promise.resolve();
      active -= 1;
      return `${item}-done`;
    }, new AbortController().signal);

    expect(result).toEqual(["one-done", "two-done", "three-done", "four-done"]);
    expect(started).toEqual(items);
    expect(maxActive).toBe(2);
  });

  it("passes one-based order and the same abort signal to each upload", async () => {
    const controller = new AbortController();
    const seen: Array<[string, number, AbortSignal]> = [];
    const result = await uploadPhotoBatch(["a", "b", "c"], async (item, order, signal) => {
      seen.push([item, order, signal]);
      return item;
    }, controller.signal);

    expect(result).toEqual(["a", "b", "c"]);
    expect(seen.map(([item, order]) => [item, order])).toEqual([["a", 1], ["b", 2], ["c", 3]]);
    expect(seen.every(([, , signal]) => signal === controller.signal)).toBe(true);
  });

  it("returns null when any upload fails", async () => {
    const result = await uploadPhotoBatch(["a", "b", "c"], async (item) => item === "b" ? null : item,
      new AbortController().signal);

    expect(result).toBeNull();
  });

  it("returns an empty array without starting workers for an empty batch", async () => {
    const upload = vi.fn();

    await expect(uploadPhotoBatch([], upload, new AbortController().signal)).resolves.toEqual([]);
    expect(upload).not.toHaveBeenCalled();
  });

  it("does not start workers when the batch signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    const upload = vi.fn();

    await expect(uploadPhotoBatch(["a"], upload, controller.signal)).resolves.toBeNull();
    expect(upload).not.toHaveBeenCalled();
  });

  it("propagates rejected uploads to the caller", async () => {
    const failure = new Error("storage unavailable");

    await expect(uploadPhotoBatch(["a"], async () => { throw failure; }, new AbortController().signal)).rejects.toBe(failure);
  });
});
