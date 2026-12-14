import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { ApiError } from "@/core/api/api-error";
import { clearPrivateQueryState, resetObservedSession } from "../query-session-cleanup";

const tick = () => new Promise(resolve => setTimeout(resolve, 10));

describe("Session cleanup keeps auth observers live", () => {
  it("removes private queries while the current auth observer can still settle to 401", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let rejectSession!: (error: Error) => void;
    const observer = new QueryObserver(client, { queryKey: QUERY_KEYS.auth.me(), queryFn: () => new Promise<unknown>((_, reject) => { rejectSession = reject; }) });
    const stop = observer.subscribe(() => {});
    client.setQueryData(["site-manager", "reports"], ["private"]);
    client.setQueryData(["expenses"], ["private"]);
    clearPrivateQueryState(client);
    assert.equal(client.getQueryCache().getAll().length, 1);
    rejectSession(new ApiError("AUTHENTICATION_REQUIRED", "Masuk kembali", 401));
    await tick();
    assert.equal(observer.getCurrentResult().isError, true);
    assert.equal(observer.getCurrentResult().isPending, false);
    assert.equal(observer.getCurrentResult().fetchStatus, "idle");
    stop(); client.clear();
  });
  it("restarts the observed auth check after identity cleanup and cannot restore a late old user", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let calls = 0; let releaseOld!: (data: { id: string }) => void; let rejectCurrent!: (error: Error) => void;
    const observer = new QueryObserver(client, { queryKey: QUERY_KEYS.auth.me(), queryFn: () => {
      calls++;
      return new Promise<{ id: string }>((resolve, reject) => { if (calls === 1) releaseOld = resolve; else rejectCurrent = reject; });
    } });
    const stop = observer.subscribe(() => {});
    client.setQueryData(["projects"], ["private"]);
    resetObservedSession(client);
    await tick();
    assert.equal(calls, 2);
    assert.equal(client.getQueryData(["projects"]), undefined);
    rejectCurrent(new ApiError("AUTHENTICATION_REQUIRED", "Masuk kembali", 401));
    await tick();
    releaseOld({ id: "expired-user" });
    await tick();
    assert.equal(observer.getCurrentResult().data, undefined);
    assert.equal(observer.getCurrentResult().isError, true);
    assert.ok(client.getQueryCache().find({ queryKey: QUERY_KEYS.auth.me(), exact: true }));
    stop(); client.clear();
  });
});
