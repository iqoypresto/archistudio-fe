import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock("@/core/api/http-client", () => ({ api: mocks }));

import { authApi } from "../auth.api";

beforeEach(() => vi.clearAllMocks());

describe("auth API", () => {
  it("posts login credentials and returns the response payload", async () => {
    const payload = { identifier: "manager", password: "secret" };
    const result = {
      csrfToken: "csrf",
      user: { id: "u-1", name: "Manager", username: "manager", phone: "", role: "OWNER", jobTitle: "Manager" },
    };
    mocks.post.mockResolvedValueOnce({ data: { data: result } });

    await expect(authApi.login(payload)).resolves.toBe(result);
    expect(mocks.post).toHaveBeenCalledWith("/auth/login", payload);
  });

  it("refreshes and logs out through their endpoints", async () => {
    const refreshed = { refreshed: true, csrfToken: "next-csrf" };
    const loggedOut = { loggedOut: true };
    mocks.post
      .mockResolvedValueOnce({ data: { data: refreshed } })
      .mockResolvedValueOnce({ data: { data: loggedOut } });

    await expect(authApi.refresh()).resolves.toBe(refreshed);
    await expect(authApi.logout()).resolves.toBe(loggedOut);
    expect(mocks.post).toHaveBeenNthCalledWith(1, "/auth/refresh");
    expect(mocks.post).toHaveBeenNthCalledWith(2, "/auth/logout");
  });

  it("loads the current profile with the optional abort signal", async () => {
    const profile = {
      id: "u-1", name: "Owner", username: "owner", phone: "", role: "OWNER", jobTitle: "Owner", isActive: true,
    };
    const controller = new AbortController();
    mocks.get.mockResolvedValueOnce({ data: { data: profile } });

    await expect(authApi.getMe(controller.signal)).resolves.toBe(profile);
    expect(mocks.get).toHaveBeenCalledWith("/auth/me", { signal: controller.signal });
  });
});
