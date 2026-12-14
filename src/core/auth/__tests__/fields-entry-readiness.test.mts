import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { QUERY_KEYS, SUPERVISOR_HOME_REPORT_QUERY } from "@/core/api/query-keys";
import { isFieldsEntryReady } from "../use-fields-entry-readiness";
const historyKey = QUERY_KEYS.reports.fieldHistoryList(SUPERVISOR_HOME_REPORT_QUERY);
function fail(client: QueryClient, key: readonly unknown[]) {
  client.getQueryCache().build(client, { queryKey: key }).setState({ status: "error", error: new Error("Fixture unavailable") });
}
describe("Fields entry readiness uses each role's existing cache", () => {
  it("does not start requests, create queries or treat missing data as ready", () => {
    const client = new QueryClient();
    assert.equal(isFieldsEntryReady(client, "SITE_MANAGER"), false); assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), false);
    assert.equal(client.getQueryCache().getAll().length, 0);
  });
  it("SM readiness does not complete SPV readiness", () => {
    const client = new QueryClient(); client.setQueryData(QUERY_KEYS.fieldBootstrap.all, {});
    assert.equal(isFieldsEntryReady(client, "SITE_MANAGER"), true); assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), false);
  });
  it("SPV waits for its Home and recent report queries, without using the SM cache", () => {
    const client = new QueryClient(); client.setQueryData(QUERY_KEYS.supervisorHome.all, {});
    assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), false);
    client.setQueryData(historyKey, { data: [] });
    assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), true); assert.equal(isFieldsEntryReady(client, "SITE_MANAGER"), false);
    assert.ok(client.getQueryCache().getAll().every(query => query.state.fetchStatus === "idle"));
  });
  it("home failures and recent report failures release to the role's page error handling", () => {
    const client = new QueryClient(); fail(client, QUERY_KEYS.supervisorHome.all);
    assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), true);
    client.clear(); client.setQueryData(QUERY_KEYS.supervisorHome.all, {}); fail(client, historyKey);
    assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), true);
    client.clear(); fail(client, QUERY_KEYS.fieldBootstrap.all); assert.equal(isFieldsEntryReady(client, "SITE_MANAGER"), true);
  });
  it("a session failure does not trap either role behind the splash", () => {
    const client = new QueryClient(); fail(client, QUERY_KEYS.auth.me());
    assert.equal(isFieldsEntryReady(client, "SITE_MANAGER"), true); assert.equal(isFieldsEntryReady(client, "SUPERVISOR"), true);
  });
});
