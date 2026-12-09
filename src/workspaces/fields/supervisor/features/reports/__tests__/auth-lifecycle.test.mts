import assert from "node:assert/strict";
import { it } from "node:test";
import { getAuthGeneration, getAuthSignal, clearPrivateClientState } from "@/core/auth/auth-lifecycle";
import { useAuthStore } from "@/core/auth/auth.store";
import { supervisorReportDraftKey, writeSupervisorReportDraft, readSupervisorReportDraft } from "@/workspaces/fields/supervisor/features/reports/lib/supervisor-report-session";

it("logout menghapus isian privat, membatalkan request, dan menjaga preferensi umum", () => {
  const original = globalThis.window;
  const data = new Map<string, string>([["theme", "dark"], ["archistudio:supervisor-report:v1:old", "private"]]);
  const storage = { get length() { return data.size; }, key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key) };
  globalThis.window = { sessionStorage: storage } as unknown as Window & typeof globalThis;
  try {
    const signal = getAuthSignal(); const before = getAuthGeneration();
    clearPrivateClientState();
    assert.equal(signal.aborted, true); assert.equal(getAuthGeneration(), before + 1);
    assert.equal(data.get("theme"), "dark"); assert.equal(data.size, 1);
  } finally { globalThis.window = original; }
});

it("isian tidak dipulihkan untuk akun berbeda pada area/tanggal yang sama", () => {
  const original = globalThis.window;
  const data = new Map<string, string>();
  globalThis.window = { sessionStorage: { getItem: (key: string) => data.get(key), setItem: (key: string, value: string) => data.set(key, value), removeItem: (key: string) => data.delete(key) } } as unknown as Window & typeof globalThis;
  try {
    useAuthStore.setState({ user: { id: "a" } as never });
    const key = supervisorReportDraftKey("area", "2026-12-09");
    assert.equal(writeSupervisorReportDraft(key, { version: 1, values: {}, step: 1, uploadSession: null, photos: [] }), true);
    assert.ok(readSupervisorReportDraft(key));
    useAuthStore.setState({ user: { id: "b" } as never });
    assert.notEqual(supervisorReportDraftKey("area", "2026-12-09"), key);
    assert.equal(readSupervisorReportDraft(key), null);
  } finally { useAuthStore.setState({ user: null }); globalThis.window = original; }
});
