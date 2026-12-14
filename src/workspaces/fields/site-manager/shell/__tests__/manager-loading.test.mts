import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { managerLoadingRoute } from "../manager-loading-route";
import { managerAsyncState } from "../manager-async-state";
import { ApiError } from "@/core/api/api-error";
describe("SM loading route vocabulary", () => {
  it("chooses page families and never treats the new report form as a detail record", () => {
    const cases = [["home", "home"], ["reports", "cards"], ["reports/new", "form"], ["reports/id", "detail"], ["supervisor-reports", "cards"], ["supervisor-reports/id", "detail"], ["finance", "finance"], ["projects", "cards"], ["projects/id", "project-detail"], ["projects/id/drawings", "files"], ["projects/id/comms", "files"], ["account", "profile"], ["help", "help"]];
    for (const [path, variant] of cases) assert.equal(managerLoadingRoute(`/fields/site-manager/${path}`).variant, variant, path);
    assert.equal(managerLoadingRoute("/fields/site-manager/reports/new").record, false);
  });
  it("uses query state for history, finance transactions and area drilldown previews", () => {
    assert.equal(managerLoadingRoute("/fields/site-manager/reports", new URLSearchParams("tab=history")).history, true);
    assert.equal(managerLoadingRoute("/fields/site-manager/finance", new URLSearchParams("tab=transactions")).financeTransactions, true);
    const area = managerLoadingRoute("/fields/site-manager/finance", new URLSearchParams("detailAreaId=area"));
    assert.equal(area.financeArea, true); assert.equal(area.title, "Detail Area");
    assert.equal(managerLoadingRoute("/fields/site-manager/finance").financeArea, false);
  });
  it("matches the shell header and navigation ownership of each destination", () => {
    for (const path of ["finance", "supervisor-reports", "reports/new", "reports/id", "supervisor-reports/id"]) assert.equal(managerLoadingRoute(`/fields/site-manager/${path}`).hasPageHeader, true, path);
    for (const path of ["home", "reports", "projects", "projects/id", "account", "help"]) assert.equal(managerLoadingRoute(`/fields/site-manager/${path}`).hasPageHeader, false, path);
    for (const path of ["home", "reports", "supervisor-reports", "finance"]) assert.equal(managerLoadingRoute(`/fields/site-manager/${path}`).showNavigation, true);
    for (const path of ["reports/new", "reports/id", "projects", "account", "help"]) assert.equal(managerLoadingRoute(`/fields/site-manager/${path}`).showNavigation, false);
  });
});
describe("SM data loading and refetch", () => {
  it("shows an initial skeleton only when there is no data", () => {
    assert.equal(managerAsyncState({ data: undefined, isLoading: true, isError: false }).loading, true);
    assert.equal(managerAsyncState({ data: [], isLoading: false, isError: false }).loading, false);
    assert.equal(managerAsyncState({ data: { id: "a" }, isLoading: false, isError: false, isFetching: true }).refreshing, true);
  });
  it("retains existing data on temporary network/server failure without claiming success", () => {
    for (const error of [new Error("offline"), new ApiError("NETWORK_ERROR", "Offline", 0), new ApiError("UNAVAILABLE", "Retry", 503), new ApiError("RATE_LIMIT", "Retry", 429)]) {
      const state = managerAsyncState({ data: [], isLoading: false, isError: true, error });
      assert.equal(state.backgroundError, true); assert.equal(state.error, false); assert.equal(state.loading, false);
      assert.equal(managerAsyncState({ data: undefined, isLoading: false, isError: true, error }).error, true);
    }
  });
  it("never retains protected/missing/invalid records after an explicit server rejection", () => {
    for (const status of [400, 401, 403, 404, 422]) {
      const state = managerAsyncState({ data: { secret: "cached" }, isLoading: false, isError: true, error: new ApiError("DENIED", "No access", status), isFetching: true });
      assert.equal(state.error, true); assert.equal(state.backgroundError, false); assert.equal(state.refreshing, false);
    }
  });
});
