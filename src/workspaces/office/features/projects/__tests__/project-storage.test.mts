import assert from "node:assert/strict";
import { afterEach, it } from "node:test";
import { api } from "@/core/api/http-client";
import { projectApi } from "@/workspaces/office/features/projects/api/project.api";

const originalAdapter = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = originalAdapter; });

it("reads readiness for the saved project with an abortable GET and preserves retry/attention states", async () => {
  const controller = new AbortController();
  for (const state of ["PREPARING", "READY", "ATTENTION"] as const) {
    api.defaults.adapter = async config => {
      assert.equal(config.method, "get");
      assert.equal(config.url, "/office/projects/project-123/storage-status");
      assert.equal(config.signal, controller.signal);
      return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { state, readyCount: state === "READY" ? 7 : 3, totalCount: 7,
          projectName: "Villa", startedAt: "2026-12-18T12:00:00Z", retrying: state === "PREPARING", takingLonger: false } } };
    };
    const result = await projectApi.getStorageStatus("project-123", controller.signal);
    assert.equal(result.state, state);
    assert.equal(result.totalCount, 7);
    assert.equal(result.retrying, state === "PREPARING");
  }
});
