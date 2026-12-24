// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { toast } from "sonner";
import {
  useCreateUserMutation,
  useResetPasswordMutation,
  useToggleUserStatusMutation,
  useUpdateUserMutation,
  useUsersQuery,
} from "../user.hooks";

const mocks = vi.hoisted(() => ({
  userApi: { getUsers: vi.fn(), createUser: vi.fn(), updateUser: vi.fn(), resetPassword: vi.fn(), toggleStatus: vi.fn() },
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("@/workspaces/office/features/members/api/user.api", () => ({ userApi: mocks.userApi }));
vi.mock("sonner", () => ({ toast: mocks.toast }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function wrapper({ children }: { children: ReactNode }) { return <QueryClientProvider client={client}>{children}</QueryClientProvider>; }
  return { client, wrapper };
}

beforeEach(() => vi.clearAllMocks());

describe("Office user hooks", () => {
  it("loads users with filters and abort signal, while disabled queries stay idle", async () => {
    const response = { data: [{ id: "user-1", name: "Ayu" }], meta: { total: 1 } };
    mocks.userApi.getUsers.mockResolvedValue(response);
    const { wrapper } = setup();
    const params = { search: "Ayu", page: 2 } as never;
    const active = renderHook(() => useUsersQuery(params, { keepPreviousData: true }), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual(response));
    expect(mocks.userApi.getUsers).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    const disabled = renderHook(() => useUsersQuery(params, { enabled: false }), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
    expect(mocks.userApi.getUsers).toHaveBeenCalledOnce();
  });

  it("creates users, invalidates user/dashboard caches, invokes callback, and reports fallback errors", async () => {
    mocks.userApi.createUser.mockResolvedValue({ id: "user-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useCreateUserMutation(callback), { wrapper });
    const payload = { username: "ayu", name: "Ayu" };
    await act(async () => { await result.current.mutateAsync(payload as never); });
    expect(mocks.userApi.createUser).toHaveBeenCalledWith(payload);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.users.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.dashboard.all });
    expect(callback).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Akun pengguna berhasil dibuat.");

    mocks.userApi.createUser.mockRejectedValueOnce(new Error(""));
    await act(async () => { await expect(result.current.mutateAsync(payload as never)).rejects.toThrow(); });
    expect(toast.error).toHaveBeenCalledWith("Gagal membuat pengguna.");
  });

  it("updates users and reports server errors", async () => {
    mocks.userApi.updateUser.mockResolvedValue({ id: "user-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useUpdateUserMutation(callback), { wrapper });
    const payload = { name: "Ayu Putri" };
    await act(async () => { await result.current.mutateAsync({ id: "user-1", payload: payload as never }); });
    expect(mocks.userApi.updateUser).toHaveBeenCalledWith("user-1", payload);
    expect(callback).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledTimes(2);
    expect(toast.success).toHaveBeenCalledWith("Data pengguna berhasil diperbarui.");

    mocks.userApi.updateUser.mockRejectedValueOnce(new Error("Role tidak diizinkan."));
    await act(async () => { await expect(result.current.mutateAsync({ id: "user-1", payload: payload as never })).rejects.toThrow("Role tidak diizinkan."); });
    expect(toast.error).toHaveBeenCalledWith("Role tidak diizinkan.");
  });

  it("resets passwords and uses the returned username in the success message", async () => {
    mocks.userApi.resetPassword.mockResolvedValue({ id: "user-1", username: "ayu" });
    const { wrapper } = setup();
    const callback = vi.fn();
    const { result } = renderHook(() => useResetPasswordMutation(callback), { wrapper });
    const payload = { temporaryPassword: "temporary-secret" };
    await act(async () => { await result.current.mutateAsync({ id: "user-1", payload: payload as never }); });
    expect(mocks.userApi.resetPassword).toHaveBeenCalledWith("user-1", payload);
    expect(toast.success).toHaveBeenCalledWith("Kata sandi akun ayu berhasil di-reset.");
    expect(callback).toHaveBeenCalledOnce();
  });

  it("shows distinct messages for user activation and deactivation", async () => {
    mocks.userApi.toggleStatus.mockResolvedValueOnce({ id: "user-1", isActive: false }).mockResolvedValueOnce({ id: "user-1", isActive: true });
    const { wrapper } = setup();
    const callback = vi.fn();
    const { result } = renderHook(() => useToggleUserStatusMutation(callback), { wrapper });
    await act(async () => { await result.current.mutateAsync({ id: "user-1", payload: { isActive: false } as never }); });
    expect(toast.success).toHaveBeenCalledWith("Akun pengguna telah dinonaktifkan.");
    await act(async () => { await result.current.mutateAsync({ id: "user-1", payload: { isActive: true } as never }); });
    expect(toast.success).toHaveBeenCalledWith("Akun pengguna berhasil diaktifkan kembali.");
    expect(callback).toHaveBeenCalledTimes(2);
  });
});
