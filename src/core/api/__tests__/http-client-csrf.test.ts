import { afterEach, describe, expect, it, vi } from "vitest";
import { AxiosError } from "axios";
import { api } from "../http-client";

const originalAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = originalAdapter;
  vi.unstubAllGlobals();
});

describe("http client CSRF recovery", () => {
  it("fetches a fresh CSRF token and retries an invalid-token request once", async () => {
    let csrfRequests = 0;
    let mutations = 0;
    const mutationTokens: Array<string | undefined> = [];
    api.defaults.adapter = async (config) => {
      const response = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config, data: { success: true, data } });
      if (config.url === "/auth/csrf") return response({ csrfToken: `csrf-${++csrfRequests}` });
      if (config.url === "/reports") {
        const header = config.headers.get("X-CSRF-Token");
        mutationTokens.push(typeof header === "string" ? header : undefined);
        mutations += 1;
        if (mutations === 1) {
          throw new AxiosError("Invalid token", "ERR_BAD_REQUEST", config, undefined, {
            config, headers: {}, status: 403, statusText: "Forbidden",
            data: { success: false, error: { code: "CSRF_INVALID", message: "Refresh token" } },
          });
        }
        return response({ id: "report-1" });
      }
      throw new Error(`Unexpected ${config.method} ${config.url}`);
    };

    const result = await api.post("/reports", { name: "Daily report" });

    expect(result.data.data).toEqual({ id: "report-1" });
    expect(csrfRequests).toBe(2);
    expect(mutations).toBe(2);
    expect(mutationTokens).toEqual(["csrf-1", "csrf-2"]);
  });

  it("clears the cached CSRF token after a successful logout", async () => {
    let csrfRequests = 0;
    api.defaults.adapter = async (config) => {
      const response = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config, data: { success: true, data } });
      if (config.url === "/auth/csrf") return response({ csrfToken: `csrf-${++csrfRequests}` });
      if (config.url === "/auth/logout") return response({ csrfToken: "logout-response-token" });
      if (config.url === "/reports") return response({ ok: true });
      throw new Error(`Unexpected ${config.method} ${config.url}`);
    };

    await api.post("/auth/logout");
    await api.post("/reports");

    expect(csrfRequests).toBe(1);
  });

  it("uses the browser lock to serialize access-token refresh", async () => {
    const request = vi.fn(async (_name: string, callback: () => Promise<void>) => callback());
    vi.stubGlobal("navigator", { locks: { request } });
    let csrfRequests = 0;
    let resourceRequests = 0;
    api.defaults.adapter = async (config) => {
      const response = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config, data: { success: true, data } });
      if (config.url === "/auth/csrf") return response({ csrfToken: `csrf-${++csrfRequests}` });
      if (config.url === "/private") {
        resourceRequests += 1;
        if (resourceRequests === 1) {
          throw new AxiosError("Expired", "ERR_BAD_REQUEST", config, undefined, {
            config, headers: {}, status: 401, statusText: "Unauthorized",
            data: { success: false, error: { code: "ACCESS_TOKEN_EXPIRED", message: "Refresh required" } },
          });
        }
        return response({ id: "private-data" });
      }
      if (config.url === "/auth/refresh") return response({ csrfToken: "after-refresh" });
      throw new Error(`Unexpected ${config.method} ${config.url}`);
    };

    const result = await api.get("/private");

    expect(result.data.data).toEqual({ id: "private-data" });
    expect(request).toHaveBeenCalledOnce();
    expect(request).toHaveBeenCalledWith("archistudio-auth-refresh", expect.any(Function));
    expect(resourceRequests).toBe(2);
  });

  it("refreshes directly when the browser lock API is unavailable", async () => {
    vi.stubGlobal("navigator", {});
    let resourceRequests = 0;
    let refreshes = 0;
    api.defaults.adapter = async (config) => {
      const response = (data: unknown) => ({ status: 200, statusText: "OK", headers: {}, config, data: { success: true, data } });
      if (config.url === "/auth/csrf") return response({ csrfToken: "csrf" });
      if (config.url === "/auth/refresh") {
        refreshes += 1;
        return response({ csrfToken: "refreshed-csrf" });
      }
      if (config.url === "/private") {
        resourceRequests += 1;
        if (resourceRequests === 1) {
          throw new AxiosError("Expired", "ERR_BAD_REQUEST", config, undefined, {
            config, headers: {}, status: 401, statusText: "Unauthorized",
            data: { success: false, error: { code: "ACCESS_TOKEN_EXPIRED", message: "Refresh required" } },
          });
        }
        return response({ id: "private-data" });
      }
      throw new Error(`Unexpected ${config.method} ${config.url}`);
    };

    const result = await api.get("/private");

    expect(result.data.data).toEqual({ id: "private-data" });
    expect(refreshes).toBe(1);
    expect(resourceRequests).toBe(2);
  });
});
