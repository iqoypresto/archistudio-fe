// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ userId: "supervisor-1" as string | null }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: { getState: () => ({ user: auth.userId ? { id: auth.userId } : null }) } }));

import { readSupervisorReportDraft, removeSupervisorReportDraft, supervisorReportDraftKey, writeSupervisorReportDraft } from "../supervisor-report-session";

const draft = { version: 1 as const, values: {}, step: 1 as const, uploadSession: null, photos: [] };

describe("Supervisor report draft session storage", () => {
  beforeEach(() => {
    auth.userId = "supervisor-1";
    sessionStorage.clear();
  });

  it("scopes draft keys to the current user and URL-encodes identifiers", () => {
    expect(supervisorReportDraftKey("area / one", "2026-12-23")).toBe("archistudio:supervisor-report:v1:supervisor-1:area%20%2F%20one:2026-12-23");
    auth.userId = null;
    expect(supervisorReportDraftKey("area", "2026-12-23")).toContain(":signed-out:area:");
  });

  it("persists the active user ID and reads a valid matching draft", () => {
    const key = supervisorReportDraftKey("area", "2026-12-23");

    expect(writeSupervisorReportDraft(key, draft)).toBe(true);
    expect(JSON.parse(sessionStorage.getItem(key) ?? "null")).toMatchObject({ ...draft, userId: "supervisor-1" });
    expect(readSupervisorReportDraft(key)).toMatchObject({ ...draft, userId: "supervisor-1" });
  });

  it("does not write without a user and rejects drafts belonging to another user", () => {
    const key = "draft-key";
    auth.userId = null;
    expect(writeSupervisorReportDraft(key, draft)).toBe(false);
    expect(sessionStorage.getItem(key)).toBeNull();

    sessionStorage.setItem(key, JSON.stringify({ ...draft, userId: "someone-else" }));
    auth.userId = "supervisor-1";
    expect(readSupervisorReportDraft(key)).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it("rejects malformed drafts and removes schema-invalid drafts", () => {
    const key = "draft-key";
    sessionStorage.setItem(key, "not-json");
    expect(readSupervisorReportDraft(key)).toBeNull();
    expect(sessionStorage.getItem(key)).toBe("not-json");

    sessionStorage.setItem(key, JSON.stringify({ version: 2, userId: "supervisor-1" }));
    expect(readSupervisorReportDraft(key)).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });

  it("returns safe fallbacks when session storage reads or writes throw", () => {
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("storage blocked"); });
    expect(readSupervisorReportDraft("draft-key")).toBeNull();
    get.mockRestore();

    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota exceeded"); });
    expect(writeSupervisorReportDraft("draft-key", draft)).toBe(false);
    set.mockRestore();
  });

  it("ignores storage removal errors", () => {
    const remove = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => { throw new Error("storage blocked"); });

    expect(() => removeSupervisorReportDraft("draft-key")).not.toThrow();

    remove.mockRestore();
  });
});
