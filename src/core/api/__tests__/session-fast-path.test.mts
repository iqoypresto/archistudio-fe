import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { AxiosError } from "axios";
import { api } from "../http-client";
import { ApiError } from "../api-error";

const original = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = original; });
describe("Initial session decisions", () => {
  it("does not request CSRF or refresh when the server confirms there are no session cookies", async () => {
    const calls: string[] = [];
    api.defaults.adapter = async config => {
      calls.push(config.url ?? "");
      throw new AxiosError("No session", "ERR_BAD_REQUEST", config, undefined, {
        config, status: 401, statusText: "Unauthorized", headers: {},
        data: { success: false, error: { code: "AUTH_SESSION_MISSING", message: "Belum login" } },
      });
    };
    await assert.rejects(() => api.get("/auth/me"), (error: unknown) => error instanceof ApiError && error.statusCode === 401);
    assert.deepEqual(calls, ["/auth/me"]);
  });
  it("still restores a session when access is absent but a refresh credential may exist", async () => {
    const calls: string[] = []; let refreshed = false;
    api.defaults.adapter = async config => {
      calls.push(config.url ?? "");
      const ok = (data: unknown) => ({ config, status: 200, statusText: "OK", headers: {}, data });
      if (config.url === "/auth/csrf") return ok({ success: true, data: { csrfToken: "fixture" } });
      if (config.url === "/auth/refresh") { refreshed = true; return ok({ success: true, data: { csrfToken: "fixture2" } }); }
      if (!refreshed) throw new AxiosError("Restore session", "ERR_BAD_REQUEST", config, undefined, {
        ...ok({ success: false, error: { code: "AUTHENTICATION_REQUIRED", message: "Periksa sesi" } }), status: 401,
      });
      return ok({ success: true, data: { id: "user", role: "SUPERVISOR" } });
    };
    const result = await api.get("/auth/me");
    assert.equal(result.data.data.role, "SUPERVISOR");
    assert.equal(calls.filter(path => path === "/auth/refresh").length, 1);
    assert.equal(calls.filter(path => path === "/auth/me").length, 2);
  });
});
