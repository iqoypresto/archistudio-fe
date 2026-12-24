import assert from "node:assert/strict";
import { afterEach, describe, it, vi } from "vitest";
import { uploadApi } from "@/core/api/upload.api";
import { uploadManagerPhoto } from "../lib/manager-photo-upload";
import { managerPhotoState } from "../lib/manager-photo-state";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
const photo = (): ManagerPhoto => ({ id: "photo", name: "photo.jpg", file: new File(["jpeg"], "photo.jpg", { type: "image/jpeg" }), caption: "", progress: 0 });
const target = { areaId: "area", reportId: "report" };
afterEach(() => vi.restoreAllMocks());
describe("SM upload receipts, retries and readiness", () => {
  it("returns an already stored photo without opening another upload", async () => {
    const ready = { ...photo(), storedFileId: "stored-already" };
    const upload = vi.spyOn(uploadApi, "uploadFile");

    const result = await uploadManagerPhoto(ready, target, () => undefined, new AbortController().signal);

    assert.equal(result, ready);
    assert.equal(upload.mock.calls.length, 0);
  });

  it("requires a local file when the photo has not been stored", async () => {
    const upload = vi.spyOn(uploadApi, "uploadFile");

    await assert.rejects(uploadManagerPhoto({ ...photo(), file: undefined }, target, () => undefined, new AbortController().signal), /Pilih ulang photo\.jpg/);
    assert.equal(upload.mock.calls.length, 0);
  });

  it("rejects an aborted signal before accepting an already stored photo", async () => {
    const controller = new AbortController();
    controller.abort();
    const upload = vi.spyOn(uploadApi, "uploadFile");

    await assert.rejects(uploadManagerPhoto({ ...photo(), storedFileId: "ready" }, target, () => undefined, controller.signal), { name: "AbortError" });
    assert.equal(upload.mock.calls.length, 0);
  });

  it("sends the photo position for backend naming, including replacement files", async () => {
    let sent: Parameters<typeof uploadApi.uploadFile>[0] | undefined;
    vi.spyOn(uploadApi, "uploadFile").mockImplementation(async (...args: Parameters<typeof uploadApi.uploadFile>) => {
      sent = args[0];
      assert.equal(args[4], "replacement.png");
      return { storedFileId: "ready", uploadSessionId: "new-session" } as Awaited<ReturnType<typeof uploadApi.uploadFile>>;
    });
    await uploadManagerPhoto({ ...photo(), name: "replacement.png" }, { ...target, photoOrder: 7 }, () => undefined, new AbortController().signal);
    assert.deepEqual(sent, { purpose: "site-manager-report-photo", ...target, photoOrder: 7 });
  });
  it("shows local readiness without claiming the file is uploaded", () => {
    assert.equal(managerPhotoState(photo()).label, "Siap dikirim");
    assert.equal(managerPhotoState({ ...photo(), file: undefined }).label, "Perlu dipilih ulang");
    assert.equal(managerPhotoState({ ...photo(), progress: 70 }, true).label, "Mengunggah 70%");
    assert.equal(managerPhotoState({ ...photo(), error: "Network" }).label, "Gagal");
    assert.equal(managerPhotoState({ ...photo(), storedFileId: "ready" }).label, "Terunggah");
  });
  it("records the session before bytes, and requires a completed receipt before Terunggah", async () => {
    let current = photo();
    vi.spyOn(uploadApi, "uploadFile").mockImplementation(async (...args: Parameters<typeof uploadApi.uploadFile>) => {
      args[5]?.({ uploadSessionId: "session-new" } as Parameters<NonNullable<typeof args[5]>>[0]);
      assert.equal(current.uploadSessionId, "session-new"); assert.equal(current.storedFileId, undefined);
      args[3]?.(99); assert.equal(current.progress, 99); assert.equal(current.storedFileId, undefined);
      return { storedFileId: "ready", uploadSessionId: "session-new" } as Awaited<ReturnType<typeof uploadApi.uploadFile>>;
    });
    current = await uploadManagerPhoto(current, target, patch => { current = { ...current, ...patch }; }, new AbortController().signal);
    assert.equal(managerPhotoState(current).label, "Terunggah");
  });
  it("retains failed-session identity and cancels it before the next attempt", async () => {
    let current = photo(); const events: string[] = [];
    vi.spyOn(uploadApi, "uploadFile").mockImplementation(async (...args: Parameters<typeof uploadApi.uploadFile>) => {
      args[5]?.({ uploadSessionId: "failed-session" } as Parameters<NonNullable<typeof args[5]>>[0]);
      throw new Error("Network");
    });
    await assert.rejects(uploadManagerPhoto(current, target, patch => { current = { ...current, ...patch }; }, new AbortController().signal));
    assert.equal(current.uploadSessionId, "failed-session"); assert.equal(current.storedFileId, undefined);
    vi.restoreAllMocks();
    vi.spyOn(uploadApi, "cancelSession").mockImplementation(async (id: string) => { events.push(`cancel:${id}`); });
    vi.spyOn(uploadApi, "uploadFile").mockImplementation(async () => { events.push("new-upload"); return { storedFileId: "ready", uploadSessionId: "next" } as Awaited<ReturnType<typeof uploadApi.uploadFile>>; });
    await uploadManagerPhoto(current, target, () => undefined, new AbortController().signal);
    assert.deepEqual(events, ["cancel:failed-session", "new-upload"]);
  });
});
