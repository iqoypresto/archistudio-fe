import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserListItem } from "@/workspaces/office/features/members/types/user.types";
import { userApi } from "../user.api";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
}));

vi.mock("@/core/api/http-client", () => ({
  api: { get: mocks.get, post: mocks.post, patch: mocks.patch },
}));

const user: UserListItem = {
  id: "user-1",
  name: "Ayu Putri",
  username: "ayu.putri",
  phone: "081234567890",
  role: "ADMIN",
  jobTitle: "Administrator",
  isActive: true,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("userApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("forwards optional list filters and AbortSignal, returning the paginated response", async () => {
    const signal = new AbortController().signal;
    const result = {
      data: [user],
      meta: { page: 2, pageSize: 10, totalItems: 11, totalPages: 2, hasNextPage: false, hasPreviousPage: true },
    };
    mocks.get.mockResolvedValue({ data: result });

    await expect(userApi.getUsers({ page: 2, pageSize: 10, search: "Ayu", role: "ADMIN", isActive: true }, signal))
      .resolves.toBe(result);
    expect(mocks.get).toHaveBeenCalledWith("/office/users", {
      params: { page: 2, pageSize: 10, search: "Ayu", role: "ADMIN", isActive: true },
      signal,
    });
  });

  it("keeps both list params and signal optional", async () => {
    const result = { data: [], meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false } };
    mocks.get.mockResolvedValue({ data: result });

    await expect(userApi.getUsers()).resolves.toBe(result);
    expect(mocks.get).toHaveBeenCalledWith("/office/users", { params: undefined, signal: undefined });
  });

  it("posts a new user and unwraps the API data envelope", async () => {
    const payload = { name: user.name, username: user.username, phone: user.phone, password: "secret-123", role: "ADMIN" as const };
    mocks.post.mockResolvedValue({ data: { success: true, message: "created", data: user } });

    await expect(userApi.createUser(payload)).resolves.toBe(user);
    expect(mocks.post).toHaveBeenCalledWith("/office/users", payload);
  });

  it("patches a user profile and unwraps the updated item", async () => {
    const payload = { name: "Ayu P." };
    mocks.patch.mockResolvedValue({ data: { success: true, message: "updated", data: user } });

    await expect(userApi.updateUser("user-1", payload)).resolves.toBe(user);
    expect(mocks.patch).toHaveBeenCalledWith("/office/users/user-1", payload);
  });

  it("patches a password reset and unwraps its identity response", async () => {
    const result = { id: "user-1", username: "ayu.putri" };
    const payload = { newPassword: "secret-456" };
    mocks.patch.mockResolvedValue({ data: { success: true, message: "reset", data: result } });

    await expect(userApi.resetPassword("user-1", payload)).resolves.toBe(result);
    expect(mocks.patch).toHaveBeenCalledWith("/office/users/user-1/reset-password", payload);
  });

  it("patches active status and unwraps the resulting status", async () => {
    const result = { id: "user-1", isActive: false };
    const payload = { isActive: false };
    mocks.patch.mockResolvedValue({ data: { success: true, message: "status changed", data: result } });

    await expect(userApi.toggleStatus("user-1", payload)).resolves.toBe(result);
    expect(mocks.patch).toHaveBeenCalledWith("/office/users/user-1/status", payload);
  });
});
