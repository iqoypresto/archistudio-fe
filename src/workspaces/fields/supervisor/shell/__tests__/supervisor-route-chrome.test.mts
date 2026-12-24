import assert from "node:assert/strict";
import { test } from "vitest";
import { supervisorLoadingRoute } from "../supervisor-loading-route";

test("SPV account and bottom navigation appear only on the five main routes", () => {
  for (const suffix of ["home", "reports", "history", "projects", "finance"]) {
    const route = supervisorLoadingRoute(`/fields/supervisor/${suffix}`);
    assert.equal(route.showAccount, true, suffix);
    assert.equal(route.showNavigation, true, suffix);
  }
  for (const suffix of ["reports/new", "reports/report-id", "projects/project-id", "projects/project-id/drawings", "projects/project-id/comms", "finance/new", "finance/expense-id", "account", "help", "history/report-id"]) {
    const route = supervisorLoadingRoute(`/fields/supervisor/${suffix}`);
    assert.equal(route.showAccount, false, suffix);
    assert.equal(route.showNavigation, false, suffix);
  }
});

test("SPV skeletons distinguish expense form/detail and keep static help free of list placeholders", () => {
  assert.equal(supervisorLoadingRoute("/fields/supervisor/finance/new").variant, "expense-form");
  assert.equal(supervisorLoadingRoute("/fields/supervisor/finance/expense-id").variant, "expense-detail");
  assert.equal(supervisorLoadingRoute("/fields/supervisor/finance/expense-id").title, "Detail Pengeluaran");
  assert.equal(supervisorLoadingRoute("/fields/supervisor/help").variant, "static");
});
