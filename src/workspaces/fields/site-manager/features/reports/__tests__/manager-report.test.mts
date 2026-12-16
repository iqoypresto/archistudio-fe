import assert from "node:assert/strict";
import { describe, it, afterEach } from "node:test";
import { managerReportSchema, validateManagerFile, validateManagerPhotos } from "@/workspaces/fields/site-manager/features/reports/schemas/manager-report.schema";
import { managerDraftKey, readManagerDraft, saveManagerDraft } from "@/workspaces/fields/site-manager/features/reports/lib/manager-report-draft";
import { clearPrivateClientState } from "@/core/auth/auth-lifecycle";
const values = { areaId: "11111111-1111-4111-8111-111111111111", eventDate: "2026-12-10", bodyBlocks: [{ type: "paragraph" as const, text: "Laporan lapangan" }] };
class MemoryStorage {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}
describe("SM AC04/07/13: form limits, refresh drafts and account isolation", () => {
  const session = new MemoryStorage();
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const oldStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  afterEach(() => {
    if (oldWindow) Object.defineProperty(globalThis, "window", oldWindow); else Reflect.deleteProperty(globalThis, "window");
    if (oldStorage) Object.defineProperty(globalThis, "sessionStorage", oldStorage); else Reflect.deleteProperty(globalThis, "sessionStorage");
    session.data.clear();
  });
  it("validates SM text budget, 20 photos, captions and JPEG/PNG/WebP only", () => {
    assert.equal(managerReportSchema.safeParse(values).success, true);
    assert.equal(managerReportSchema.safeParse({ ...values, bodyBlocks: Array.from({ length: 11 }, () => ({ type: "paragraph", text: "x".repeat(5000) })) }).success, false);
    const photo = { id: "photo", name: "photo.jpg", caption: "Bukti", storedFileId: "ready", progress: 100 };
    assert.equal(validateManagerPhotos(Array.from({ length: 20 }, (_, i) => ({ ...photo, id: String(i) }))), null);
    assert.ok(validateManagerPhotos(Array.from({ length: 21 }, () => photo)));
    assert.equal(validateManagerPhotos([{ ...photo, caption: " " }]), null);
    assert.ok(validateManagerPhotos([{ ...photo, caption: "x".repeat(501) }]));
    assert.ok(validateManagerPhotos([{ ...photo, storedFileId: undefined }]));
    assert.equal(validateManagerFile(new File(["a"], "photo.heic", { type: "image/heic" })), false);
    assert.equal(validateManagerFile(new File(["a"], "photo.webp", { type: "image/webp" })), true);
  });
  it("persists stable report identity and metadata while requiring local file reselection after reload", () => {
    Object.defineProperty(globalThis, "sessionStorage", { value: session, configurable: true });
    const key = managerDraftKey("sm-one", "URGENT");
    saveManagerDraft(key, { reportId: "stable-report", values, step: 2, sessionStarted: true, uncertain: true,
      photos: [{ id: "p", name: "photo.jpg", caption: "Bukti", file: new File(["binary"], "photo.jpg"), progress: 50, uploadSessionId: "upload" }] });
    assert.equal(session.getItem(key)?.includes('"file":'), false);
    const restored = readManagerDraft(key)!;
    assert.equal(restored.reportId, "stable-report"); assert.equal(restored.uncertain, true);
    assert.equal(restored.photos[0]?.file, undefined); assert.equal(restored.photos[0]?.uploadSessionId, "upload");
    assert.ok(validateManagerPhotos(restored.photos));
    assert.equal(readManagerDraft(managerDraftKey("sm-two", "URGENT")), null);
  });
  it("clears both SM and SPV private drafts on logout without deleting unrelated storage", () => {
    Object.defineProperty(globalThis, "sessionStorage", { value: session, configurable: true });
    Object.defineProperty(globalThis, "window", { value: { sessionStorage: session }, configurable: true });
    session.setItem(managerDraftKey("sm-one", "WEEKLY", "area", "2026-12-07"), "private");
    session.setItem("archistudio:supervisor-report:private", "private"); session.setItem("unrelated", "keep");
    clearPrivateClientState();
    assert.equal(session.length, 1); assert.equal(session.getItem("unrelated"), "keep");
  });
  it("recovers a draft from the reverted scalar editor without losing the text", () => {
    Object.defineProperty(globalThis, "sessionStorage", { value: session, configurable: true });
    const key = managerDraftKey("sm-one", "WEEKLY", "area", "2026-12-07");
    session.setItem(key, JSON.stringify({ reportId: "stable", values: { areaId: values.areaId, eventDate: values.eventDate, bodyText: "A\nB\n- C" }, photos: [], step: 0, sessionStarted: false }));
    const restored = readManagerDraft(key)!;
    assert.deepEqual(restored.values.bodyBlocks, [{ type: "paragraph", text: "A\nB\n- C" }]);
    assert.equal("bodyText" in restored.values, false);
  });
  it("does not persist or restore blank untouched drafts", () => {
    Object.defineProperty(globalThis, "sessionStorage", { value: session, configurable: true });
    const key = managerDraftKey("sm-one", "WEEKLY", "area", "2026-12-14");
    saveManagerDraft(key, { reportId: "empty-id", values: { areaId: values.areaId, eventDate: values.eventDate, bodyBlocks: [{ type: "paragraph", text: "   " }] }, photos: [], step: 0, sessionStarted: false });
    assert.equal(session.getItem(key), null);
    assert.equal(readManagerDraft(key), null);
  });
});
