import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatSupervisorSubmittedAt } from "@/workspaces/fields/supervisor/features/reports/components/history/supervisor-history-date.utils";

describe("SPV history uses the server submission time", () => {
  it("converts UTC to the project's local time", () => {
    assert.equal(formatSupervisorSubmittedAt("2026-12-09T07:15:00Z"), "Dikirim 14:15 WIB");
  });
  it("keeps midnight rollover correct", () => {
    assert.equal(formatSupervisorSubmittedAt("2026-12-09T18:05:00Z"), "Dikirim 01:05 WIB");
  });
  it("does not invent a time for missing or invalid timestamps", () => {
    assert.equal(formatSupervisorSubmittedAt(null), "Waktu kirim tidak tersedia");
    assert.equal(formatSupervisorSubmittedAt("invalid"), "Waktu kirim tidak tersedia");
  });
});
