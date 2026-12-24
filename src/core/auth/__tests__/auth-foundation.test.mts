import assert from "node:assert/strict";
import { afterAll, afterEach, beforeEach, describe, it } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { api, configureHttpAuthAdapter } from "@/core/api/http-client";
import { loginSchema } from "@/core/auth/auth.validation";
import { ARCHISTUDIO_AUTH_STORAGE_KEY, getDefaultRouteForRole, useAuthStore } from "@/core/auth/auth.store";
import type { AuthUserProfile } from "@/core/types/auth.types";
import { createAxiosErrorResponse, createMemoryStorage } from "@test/helpers/http-mock.helper.mjs";

const user: AuthUserProfile = { id: "user-1", name: "Andi", username: "andi", phone: "08123456789", role: "SUPERVISOR", jobTitle: "Supervisor" };
const originalAdapter = api.defaults.adapter;
configureHttpAuthAdapter({ clearSession: () => useAuthStore.getState().clearSession() });
afterAll(() => configureHttpAuthAdapter(null));

describe("Cookie authentication — approved architecture revision", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "window", { value: { localStorage: createMemoryStorage() }, configurable: true });
    useAuthStore.getState().clearSession();
  });
  afterEach(() => { api.defaults.adapter = originalAdapter; });
  it("validates login input", () => {
    assert.equal(loginSchema.safeParse({ identifier: "ab", password: "123" }).success, false);
    assert.equal(loginSchema.parse({ identifier: "  andi ", password: "secret123" }).identifier, "andi");
  });
  it("keeps profile in memory and deletes legacy credentials instead of restoring them", () => {
    window.localStorage.setItem(ARCHISTUDIO_AUTH_STORAGE_KEY, JSON.stringify({ accessToken: "stolen", refreshToken: "old" }));
    useAuthStore.getState().hydrateFromStorage();
    assert.equal(window.localStorage.getItem(ARCHISTUDIO_AUTH_STORAGE_KEY), null);
    assert.equal(useAuthStore.getState().user, null);
    useAuthStore.getState().setSession({ user });
    assert.equal(window.localStorage.getItem(ARCHISTUDIO_AUTH_STORAGE_KEY), null);
    assert.equal(useAuthStore.getState().user?.id, user.id);
    assert.equal("accessToken" in useAuthStore.getState(), false);
    assert.equal(getDefaultRouteForRole("SUPERVISOR"), "/fields/supervisor/home");
    assert.equal(getDefaultRouteForRole("SITE_MANAGER"), "/fields/site-manager/home");
    assert.equal(getDefaultRouteForRole("OWNER"), "/office/dashboard");
    assert.equal(getDefaultRouteForRole("ADMIN"), "/office/dashboard");
  });
  it("sends credentials without an Authorization token and clears disabled sessions", async () => {
    useAuthStore.getState().setSession({ user });
    api.defaults.adapter = async (config) => {
      assert.equal(config.withCredentials, true);
      assert.equal(config.headers.Authorization, undefined);
      throw createAxiosErrorResponse(403, { success: false, error: { code: "ACCOUNT_INACTIVE", message: "Nonaktif" } }, config);
    };
    await assert.rejects(() => api.get("/auth/me"), (error: unknown) => error instanceof ApiError && error.code === "ACCOUNT_INACTIVE");
    assert.equal(useAuthStore.getState().user, null);
  });
  it("shares one refresh for parallel expired requests and sends CSRF rather than raw tokens", async () => {
    let refreshed = false;
    let count = 0;
    api.defaults.adapter = async (config) => {
      const ok = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config, data: { success: true, data } });
      if (config.url === "/auth/csrf") return ok({ csrfToken: "csrf-before" });
      if (config.url === "/auth/refresh") {
        count++;
        assert.equal(config.headers.get("X-CSRF-Token"), "csrf-before");
        assert.equal(config.data, undefined);
        await new Promise((resolve) => setTimeout(resolve, 15));
        refreshed = true;
        return ok({ refreshed: true, csrfToken: "csrf-after" });
      }
      if (!refreshed) throw createAxiosErrorResponse(401, { success: false, error: { code: "ACCESS_TOKEN_EXPIRED", message: "Expired" } }, config);
      return ok({ path: config.url });
    };
    const results = await Promise.all([api.get("/auth/me"), api.get("/projects")]);
    assert.equal(count, 1);
    assert.deepEqual(results.map((result) => result.status), [200, 200]);
  });
  it("clears user state when refresh is revoked, without an endless retry", async () => {
    useAuthStore.getState().setSession({ user });
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config, data: { data: { csrfToken: "csrf" } } };
      const code = config.url === "/auth/refresh" ? "REFRESH_TOKEN_INVALID" : "ACCESS_TOKEN_EXPIRED";
      throw createAxiosErrorResponse(401, { success: false, error: { code, message: "Sesi berakhir" } }, config);
    };
    await assert.rejects(() => api.get("/auth/me"), (error: unknown) => error instanceof ApiError && error.code === "REFRESH_TOKEN_INVALID");
    assert.equal(useAuthStore.getState().user, null);
  });
});
