import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { financeSelection, financeParams } from "../lib/manager-finance-state";
describe("SM finance navigation", () => {
  it("opens summary by default and sanitizes invalid pagination, category and sort", () => {
    const state = financeSelection(new URLSearchParams("page=-4&category=FAKE&sortBy=hack"));
    assert.equal(state.tab, "summary"); assert.equal(state.page, 1); assert.equal(state.category, undefined); assert.equal(state.sortBy, "newest");
  });
  it("changing project/week clears drilldown and all transaction filters, preserving tab", () => {
    const current = new URLSearchParams("projectId=p&weekStart=2026-12-07&tab=transactions&detailAreaId=a&areaId=a&category=MEAL&sortBy=highest&page=5");
    for (const change of [{ projectId: "new" }, { weekStart: "2026-12-14" }]) {
      const next = financeParams(current, change);
      for (const key of ["page", "detailAreaId", "areaId", "category", "sortBy"]) assert.equal(next.has(key), false);
      assert.equal(next.get("tab"), "transactions");
    }
    assert.equal(current.get("page"), "5");
  });
  it("filters and sorting reset page without changing week or project", () => {
    const next = financeParams(new URLSearchParams("projectId=p&weekStart=2026-12-07&page=4"), { areaId: "a", category: "MEAL", sortBy: "highest" });
    assert.equal(next.has("page"), false); assert.equal(next.get("projectId"), "p"); assert.equal(next.get("weekStart"), "2026-12-07");
    assert.equal(financeSelection(next).sortBy, "highest"); assert.equal(financeSelection(next).category, "MEAL");
  });
});
