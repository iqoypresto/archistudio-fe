import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { financeWeek, financeMoney, financeProofs, managerWeekRange } from "../manager-finance-display";
import type { ExpenseItem } from "../types/expense.types";
describe("SM finance: calendar periods and proof presentation", () => {
  it("uses Monday–Sunday across the year boundary and rejects impossible/non-Monday URL dates", () => {
    assert.deepEqual(financeWeek(null, "2027-01-01"), { weekStart: "2026-12-28", validWeek: true });
    assert.deepEqual(financeWeek("2028-02-28", "2027-01-01"), { weekStart: "2028-02-28", validWeek: true });
    for (const invalid of ["2026-02-30", "2026-12-12", "garbage", "2026-13-01"]) assert.equal(financeWeek(invalid, "2027-01-01").validWeek, false);
    assert.match(managerWeekRange("2026-11-30"), /30 Nov.*06 Des 2026/);
    assert.match(managerWeekRange("2026-12-28"), /28 Des 2026.*03 Jan 2027/);
  });
  it("formats money without losing integer precision", () => {
    assert.match(financeMoney("9007199254740993"), /9\.007\.199\.254\.740\.993/);
  });
  it("uses all proof photos, deduplicates references and supports legacy primary proof", () => {
    const item = { proofStoredFileId: "primary", proofContentPath: "/files/primary/content" } as ExpenseItem;
    assert.deepEqual(financeProofs(item).map(p => p.storedFileId), ["primary"]);
    item.proofPhotos = [{ storedFileId: "a", contentPath: "/files/a/content", sortOrder: 0 }, { storedFileId: "b", contentPath: "/files/b/content", sortOrder: 1 }, { storedFileId: "a", contentPath: "/files/a/content", sortOrder: 2 }];
    assert.deepEqual(financeProofs(item).map(p => p.storedFileId), ["a", "b"]);
  });
});
