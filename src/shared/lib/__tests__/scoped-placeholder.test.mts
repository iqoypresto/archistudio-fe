import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { scopedPlaceholder } from "../scoped-placeholder";
import { ApiError } from "@/core/api/api-error";

describe("Scoped filter continuity", () => {
  it("retains list pages but never crosses project, area, week, category or surface", () => {
    const first = ["site-manager", "finance", "list", { projectId: "p", areaId: "a", weekStart: "2026-12-07", category: "MEAL", page: 1 }];
    const previous = { queryKey: first, state: { status: "success" } };
    const data = { rows: ["authorized"] };
    const next = [...first.slice(0, 3), { ...first[3] as object, page: 2, sortBy: "highest" }];
    const policy = { fields: ["page", "sortBy"] };
    assert.equal(scopedPlaceholder(next, policy)(data, previous), data);
    for (const field of ["projectId", "areaId", "weekStart", "category"]) {
      const key = [...first.slice(0, 3), { ...first[3] as object, [field]: "different", page: 2 }];
      assert.equal(scopedPlaceholder(key, policy)(data, previous), undefined, field);
    }
    assert.equal(scopedPlaceholder(["supervisor", ...next.slice(1)], policy)(data, previous), undefined);
    assert.equal(scopedPlaceholder(next, policy)(data, { ...previous, state: { status: "error" } }), undefined);
  });
  it("keeps search results within a document direction and archive state", () => {
    const previous = { queryKey: ["project-comms", "fields/supervisor", "p", { direction: "INBOUND", search: "old", attachmentsOnly: true }], state: { status: "success" } };
    const data = ["document"];
    const key = ["project-comms", "fields/supervisor", "p", { direction: "INBOUND", search: "new", attachmentsOnly: true }];
    assert.equal(scopedPlaceholder(key, { fields: ["search"] })(data, previous), data);
    assert.equal(scopedPlaceholder([...key.slice(0, 3), { direction: "OUTBOUND", search: "new", attachmentsOnly: true }], { fields: ["search"] })(data, previous), undefined);
  });
  it("retains only the same page size/project for SM history", () => {
    const previous = { queryKey: ["site-manager", "reports", "fields/site-manager", "history", 1, 20, { projectId: "p", type: "WEEKLY" }], state: { status: "success" } };
    const next = ["site-manager", "reports", "fields/site-manager", "history", 2, 20, { projectId: "p", type: "URGENT" }];
    assert.deepEqual(scopedPlaceholder(next, { indices: [4], fields: ["type"] })([], previous), []);
    assert.equal(scopedPlaceholder([...next.slice(0, 5), 50, next[6]], { indices: [4], fields: ["type"] })([], previous), undefined);
  });
  it("keeps observer data during filtering and ignores a late response for an obsolete filter", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const releases = new Map<string, (value: string[]) => void>();
    const options = (search: string) => {
      const queryKey = ["reports", "field", "history", { scope: "own", search }];
      return { queryKey, placeholderData: scopedPlaceholder(queryKey, { fields: ["search"] }), queryFn: () => search === "first" ? Promise.resolve(["first"]) : new Promise<string[]>(resolve => releases.set(search, resolve)) };
    };
    await client.fetchQuery(options("first"));
    const observer = new QueryObserver(client, options("first"));
    const stop = observer.subscribe(() => {});
    observer.setOptions(options("second"));
    assert.equal(observer.getCurrentResult().isPlaceholderData, true);
    assert.deepEqual(observer.getCurrentResult().data, ["first"]);
    observer.setOptions(options("third"));
    releases.get("third")!(["third"]);
    await new Promise(resolve => setTimeout(resolve, 5));
    releases.get("second")!(["obsolete"]);
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.deepEqual(observer.getCurrentResult().data, ["third"]);
    assert.equal(observer.getCurrentResult().isPlaceholderData, false);
    stop(); client.clear();
  });
  it("removes placeholder records after denial instead of presenting them as current results", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const first = ["expenses", "supervisor-list", "p", "a", "week", 1];
    client.setQueryData(first, ["authorized"]);
    const observer = new QueryObserver(client, { queryKey: first, queryFn: async () => ["authorized"], staleTime: Infinity });
    const stop = observer.subscribe(() => {});
    const next = [...first.slice(0, 5), 2];
    observer.setOptions({ queryKey: next, placeholderData: scopedPlaceholder(next, { indices: [5] }), queryFn: async () => { throw new ApiError("SCOPE_FORBIDDEN", "Ditolak", 403); } });
    assert.equal(observer.getCurrentResult().isPlaceholderData, true);
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(observer.getCurrentResult().data, undefined);
    assert.equal(observer.getCurrentResult().isError, true);
    stop(); client.clear();
  });
});
