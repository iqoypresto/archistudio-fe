import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { AxiosError } from "axios";
import { api, configureHttpAuthAdapter } from "../http-client";
import { ApiError } from "../api-error";
const original = api.defaults.adapter;
afterEach(() => { api.defaults.adapter = original; configureHttpAuthAdapter(null); });
describe("Binary downloads preserve cookie refresh and structured API failures", () => {
  it("refreshes an expired access cookie before retrying XLSX without clearing the user", async () => {
    let refreshes = 0; let cleared = false;
    configureHttpAuthAdapter({ clearSession() { cleared = true; } });
    api.defaults.adapter = async config => {
      const ok = (data: unknown) => ({ config, status: 200, statusText: "OK", headers: {}, data });
      if (config.url === "/auth/csrf") return ok({ success: true, data: { csrfToken: "csrf" } });
      if (config.url === "/auth/refresh") { refreshes++; return ok({ success: true, data: { csrfToken: "csrf2" } }); }
      if (!refreshes) throw new AxiosError("Expired", "ERR_BAD_REQUEST", config, undefined, {
        ...ok(new Blob([JSON.stringify({ success: false, error: { code: "ACCESS_TOKEN_EXPIRED", message: "Expired" } })], { type: "application/json" })), status: 401,
      });
      return ok(new Blob(["workbook bytes"], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    };
    const response = await api.get("/fields/site-manager/expenses/export.xlsx", { responseType: "blob" });
    assert.equal(await response.data.text(), "workbook bytes"); assert.equal(refreshes, 1); assert.equal(cleared, false);
  });
  it("preserves scope denial for a JSON error returned as a Blob", async () => {
    api.defaults.adapter = async config => { throw new AxiosError("Forbidden", "ERR_BAD_REQUEST", config, undefined, {
      config, headers: {}, status: 403, statusText: "Forbidden", data: new Blob([JSON.stringify({ success: false, error: { code: "AREA_SCOPE_FORBIDDEN", message: "Area tidak berizin" } })], { type: "application/json" }),
    }); };
    await assert.rejects(() => api.get("/fields/site-manager/expenses/export.xlsx", { responseType: "blob" }), (error: unknown) => error instanceof ApiError && error.code === "AREA_SCOPE_FORBIDDEN" && error.statusCode === 403);
  });
});
