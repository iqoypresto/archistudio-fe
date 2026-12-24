// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearManagerDraft, hasMeaningfulManagerDraft, managerDraftKey, readManagerDraft, saveManagerDraft, type ManagerDraft } from "../lib/manager-report-draft";
const values = { areaId: "a", eventDate: "2026-12-23", bodyBlocks: [{ type: "paragraph" as const, text: "Progress" }] };
const draft = (): ManagerDraft => ({ reportId: "r", values, step: 1, sessionStarted: false, photos: [] });
describe("Manager draft storage recovery", () => {
  beforeEach(() => sessionStorage.clear());
  it.each([null, 2, {}, { reportId: "r" }, { reportId: "r", values }, { reportId: 2, values, photos: [] }, { reportId: "r", values, photos: {} }, { reportId: "r", values, photos: Array.from({ length: 21 }, () => ({})) }])("ignores malformed persisted drafts %j", (value) => {
    sessionStorage.setItem("draft", JSON.stringify(value));
    expect(readManagerDraft("draft")).toBeNull();
  });
  it("contains corrupt JSON and denied storage access", () => {
    sessionStorage.setItem("draft", "{invalid");
    expect(readManagerDraft("draft")).toBeNull();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Denied"); });
    expect(readManagerDraft("draft")).toBeNull();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Denied"); });
    expect(() => saveManagerDraft("draft", draft())).not.toThrow();
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("Denied"); });
    expect(() => clearManagerDraft("draft")).not.toThrow();
  });
  it("normalizes incomplete old drafts and photo receipts without restoring binary files", () => {
    sessionStorage.setItem("draft", JSON.stringify({ ...draft(), values: { areaId: "a", eventDate: "2026-12-23" }, step: 9, photos: [{ id: "p", name: "photo", caption: 2, storedFileId: "f", progress: 10 }] }));
    const restored = readManagerDraft("draft");
    expect(restored?.step).toBe(2);
    expect(restored?.values.bodyBlocks).toEqual([{ type: "paragraph", text: "" }]);
    expect(restored?.photos[0]).toMatchObject({ id: "p", caption: "", progress: 100, storedFileId: "f" });
    sessionStorage.setItem("draft", JSON.stringify({ ...draft(), step: -2 }));
    expect(readManagerDraft("draft")?.step).toBe(0);
  });
  it("counts uncertain, started, multi-block and photo drafts as meaningful", () => {
    const blank = { ...draft(), values: { ...values, bodyBlocks: [{ type: "paragraph" as const, text: " " }] } };
    expect(hasMeaningfulManagerDraft(blank)).toBe(false);
    expect(hasMeaningfulManagerDraft({ ...blank, uncertain: true })).toBe(true);
    expect(hasMeaningfulManagerDraft({ ...blank, sessionStarted: true })).toBe(true);
    expect(hasMeaningfulManagerDraft({ ...blank, values: { ...values, bodyBlocks: [...blank.values.bodyBlocks, ...blank.values.bodyBlocks] } })).toBe(true);
    expect(hasMeaningfulManagerDraft({ ...blank, photos: [{ id: "p", name: "photo", caption: "", progress: 0 }] })).toBe(true);
  });
  it("scopes keys and saves only recoverable metadata", () => {
    expect(managerDraftKey("u", "URGENT")).toBe("archistudio:site-manager-report:u:URGENT:choose:urgent");
    expect(managerDraftKey("u", "WEEKLY", "a", "2026-12-21")).toContain(":a:2026-12-21");
    const photo = { id: "p", name: "local.png", caption: undefined, file: new File(["png"], "local.png"), progress: 50, error: "offline" };
    saveManagerDraft("draft", { ...draft(), photos: [{ ...photo, caption: "" }] });
    const raw = JSON.parse(sessionStorage.getItem("draft")!);
    expect(raw.photos[0]).toMatchObject({ id: "p", progress: 50, error: "offline" });
    expect(raw.photos[0]).not.toHaveProperty("file");
  });
});
