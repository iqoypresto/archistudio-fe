import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { api } from "../http-client";
import { uploadApi } from "../upload.api";

const originalAdapter = api.defaults.adapter;
const receipt = { uploadSessionId: "session", storedFileId: "stored", chunkSizeBytes: 4,
  expiresAt: "2026-12-09T00:00:00Z", fileName: "photo.jpg", contentType: "image/jpeg", fileSizeBytes: 4 };
afterEach(() => { api.defaults.adapter = originalAdapter; });

describe("Shared upload client after removing workspace arguments", () => {
  it("preserves target, callback, progress and abort signal across upload requests", async () => {
    const controller = new AbortController();
    const calls: string[] = [], progress: number[] = [];
    let sessionId: string | undefined;
    api.defaults.adapter = async (config) => {
      const respond = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data } });
      if (config.url === "/auth/csrf") return respond({ csrfToken: "test-csrf" });
      calls.push(`${config.method} ${config.url}`);
      assert.ok(config.signal);
      assert.equal(config.signal.aborted, controller.signal.aborted);
      assert.equal(config.headers.get("X-CSRF-Token"), "test-csrf");
      if (config.url === "/uploads/sessions") {
        const payload = JSON.parse(config.data);
        assert.match(payload.file.requestId, /^[0-9a-f-]{36}$/);
        delete payload.file.requestId;
        assert.deepEqual(payload, { purpose: "drawing", projectId: "project", file: {
          fileName: "photo.jpg", contentType: "image/jpeg", fileSizeBytes: 4 } });
        return respond(receipt);
      }
      if (config.url?.endsWith("/chunks")) {
        assert.equal(config.headers.get("Content-Range"), "bytes 0-3/4");
        return respond({ nextOffsetBytes: 4 });
      }
      assert.equal(config.url, "/uploads/sessions/session/complete");
      return respond({ ...receipt, uploadedAt: "2026-12-08T10:00:00Z" });
    };
    const result = await uploadApi.uploadFile({ purpose: "drawing", projectId: "project" },
      new Blob(["test"]), "image/jpeg", n => progress.push(n), "photo.jpg",
      session => { sessionId = session.uploadSessionId; }, controller.signal);
    assert.equal(sessionId, "session");
    assert.equal(result.storedFileId, "stored");
    assert.equal(progress.at(-1), 100);
    assert.deepEqual(calls, ["post /uploads/sessions", "put /uploads/sessions/session/chunks",
      "post /uploads/sessions/session/complete"]);
  });

  it("cancels the created session when upload fails and status cannot be reconciled", async () => {
    const calls: string[] = [];
    api.defaults.adapter = async (config) => {
      const respond = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data } });
      if (config.url === "/auth/csrf") return respond({ csrfToken: "test-csrf" });
      calls.push(`${config.method} ${config.url}`);
      if (config.url === "/uploads/sessions") return respond(receipt);
      if (config.method === "delete") return respond({ cancelled: true });
      throw new Error("Upload unavailable");
    };
    await assert.rejects(() => uploadApi.uploadFile({ purpose: "drawing", projectId: "project" },
      new Blob(["test"]), "image/jpeg"));
    assert.ok(calls.includes("delete /uploads/sessions/session"));
    assert.ok(!calls.some(call => call.endsWith("/complete")));
  });

  it("passes a status request abort signal as the second argument", async () => {
    const controller = new AbortController();
    api.defaults.adapter = async (config) => {
      assert.equal(config.url, "/uploads/sessions/session");
      assert.equal(config.signal, controller.signal);
      return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { status: "ACTIVE", nextOffsetBytes: 4 } } };
    };
    const result = await uploadApi.getStatus("session", controller.signal);
    assert.equal(result.nextOffsetBytes, 4);
  });
});
