import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { submitExpenseWithProof, type UploadedExpenseProof } from "../lib/expense-submission";
import { api } from "@/core/api/http-client";
import { expenseApi } from "../api/expense.api";

function deferred() { let resolve!: () => void; const promise = new Promise<void>(done => { resolve = done; }); return { promise, resolve }; }
const values = { category: "MEAL" as const, expenseDate: "2026-12-15", amount: "60000", description: "Konsumsi" };
test("expense uploads use two workers and preserve proof order despite out-of-order completion", async () => {
  const files = [0,1,2].map(i => new File(["proof"], `${i}.jpg`, { type: "image/jpeg" }));
  const gates = files.map(deferred); let active = 0, maximum = 0, saved = false;
  const started: number[] = [];
  const task = submitExpenseWithProof({ proof: files[0]!, proofs: files, areaId: "area", values, uploaded: null, signal: new AbortController().signal,
    onUploaded: () => {}, onPhase: () => {}, upload: async (_id, _file, index) => {
      started.push(index); maximum = Math.max(maximum, ++active); await gates[index]!.promise; active--; return { storedFileId: `proof-${index}` };
    }, save: async payload => { saved = true; assert.equal(active, 0); assert.deepEqual(payload.proofStoredFileIds, ["proof-0","proof-1","proof-2"]); },
  });
  assert.deepEqual(started, [0,1]); assert.equal(saved, false);
  gates[1]!.resolve(); await setImmediate(); assert.deepEqual(started, [0,1,2]);
  gates[2]!.resolve(); gates[0]!.resolve(); await task;
  assert.equal(maximum, 2); assert.equal(saved, true);
});
test("a failed batch waits for the in-flight worker, then retries only missing photos with the same expense ID", async () => {
  const files = [0,1].map(i => new File(["proof"], `${i}.jpg`, { type: "image/jpeg" }));
  const fail = deferred(), finish = deferred(); let receipt: UploadedExpenseProof | null = null;
  let settled = false, saves = 0; const calls: number[] = [];
  const options = { proof: files[0]!, proofs: files, areaId: "area", values, uploaded: null, signal: new AbortController().signal,
    onUploaded: (value: UploadedExpenseProof) => { receipt = value; }, onPhase: () => {},
    upload: async (_id: string, _file: File, index: number) => { calls.push(index); if (!index) { await fail.promise; throw new Error("First upload failed"); } await finish.promise; return { storedFileId: "proof-1" }; },
    save: async () => { saves++; },
  };
  const task = submitExpenseWithProof(options); task.then(() => { settled = true; }, () => { settled = true; });
  fail.resolve(); await setImmediate(); assert.equal(settled, false); assert.equal(saves, 0);
  finish.resolve(); await assert.rejects(task, /First upload failed/);
  const initial = receipt as UploadedExpenseProof | null;
  assert.equal(initial?.photos?.length, 1);
  await submitExpenseWithProof({ ...options, uploaded: receipt, upload: async (id, _file, index) => {
    calls.push(index); assert.equal(id, initial?.expenseId); return { storedFileId: "proof-0" };
  }, save: async payload => { saves++; assert.deepEqual(payload.proofStoredFileIds, ["proof-0","proof-1"]); } });
  assert.deepEqual(calls, [0,1,0]); assert.equal(saves, 1);
});
test("expense save has a 45-second request deadline independent of the global 15-second default", async t => {
  const signal = new AbortController().signal;
  t.mock.method(api, "post", async (_url: string, _payload: unknown, config: { signal: AbortSignal; timeout: number }) => {
    assert.equal(config.timeout, 45_000); assert.equal(config.signal, signal); return { data: { data: { id: "saved" } } };
  });
  assert.equal((await expenseApi.create({ ...values, expenseId: "id", amount: 60000, proofStoredFileId: "file" }, signal)).id, "saved");
});
