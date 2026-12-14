import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { managerDeadline, managerObligationState, managerWeekRange, managerWeeklyDeadline } from "../lib/manager-obligation-display";

describe("SM report cards preserve calendar dates and submission state", () => {
  it("shows the entire Monday–Sunday period, including month and year boundaries", () => {
    assert.match(managerWeekRange("2026-11-30"), /30 Nov.*06 Des 2026/);
    assert.match(managerWeekRange("2026-12-28"), /28 Des 2026.*03 Jan 2027/);
  });
  it("formats the actual deadline instant in WIB instead of the device timezone", () => {
    const text = managerDeadline("2026-12-05T11:00:00.000Z");
    assert.match(text, /Sabtu/);
    assert.match(text, /05 Des 2026/);
    assert.match(text, /18[.:]00 WIB/);
  });
  it("shows the weekly form deadline on Saturday at 18:00 WIB, including across years", () => {
    assert.equal(managerWeeklyDeadline("2026-11-30"), "2026-12-05T11:00:00.000Z");
    assert.equal(managerWeeklyDeadline("2026-12-28"), "2027-01-02T11:00:00.000Z");
    assert.match(managerDeadline(managerWeeklyDeadline("2026-12-28")), /Sabtu.*02 Jan 2027.*18[.:]00 WIB/);
  });
  it("never labels an already submitted late report as still missing", () => {
    assert.deepEqual(managerObligationState({ reportId: "saved", timeliness: "LATE", canCreate: false }),
      { tone: "submitted", label: "Terkirim terlambat", action: "Lihat Laporan" });
    assert.equal(managerObligationState({ reportId: null, timeliness: "LATE", canCreate: true }).action, "Buat Susulan");
    assert.equal(managerObligationState({ reportId: null, timeliness: "DUE", canCreate: true }).action, "Buat Laporan");
  });
});
