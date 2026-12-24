// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useFieldsEntryStore } from "@/core/auth/fields-entry.store";
import { useAuthStore } from "@/core/auth/auth.store";
import { authApi } from "@/core/auth/auth.api";
import { useLoginMutation, useLogoutMutation, useMeQuery } from "@/core/auth/auth.hooks";
import { toast } from "sonner";
import type { AuthUserProfile } from "@/core/types/auth.types";

vi.mock("@/core/auth/auth.api", () => ({
  authApi: {
    getMe: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const user: AuthUserProfile = {
  id: "spv-1",
  name: "Ayu Putri",
  username: "ayu",
  phone: "08123456789",
  role: "SUPERVISOR",
  jobTitle: "Supervisor",
};

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, wrapper };
}

describe("auth React Query hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().clearSession(false);
    useFieldsEntryStore.setState({ pending: null });
  });

  afterEach(() => {
    useAuthStore.getState().clearSession(false);
    useFieldsEntryStore.setState({ pending: null });
  });

  it("keeps the me request disabled when the caller disables it", () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useMeQuery(false), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(authApi.getMe).not.toHaveBeenCalled();
  });

  it("on login clears private cache, arms field entry, sets session and welcomes the user", async () => {
    vi.mocked(authApi.login).mockResolvedValue({ csrfToken: "csrf", user });
    const { client, wrapper } = setup();
    const sessionKey = QUERY_KEYS.auth.me();
    const privateKey = ["projects", "private-test"] as const;
    client.setQueryData(sessionKey, { previous: true });
    client.setQueryData(privateKey, { secret: true });

    const { result } = renderHook(() => useLoginMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ identifier: "ayu", password: "secret123" });
    });

    expect(useAuthStore.getState().user).toEqual(user);
    expect(useFieldsEntryStore.getState().pending).toMatchObject({ userId: user.id, role: user.role });
    expect(client.getQueryData(privateKey)).toBeUndefined();
    expect(client.getQueryData(sessionKey)).toEqual({ previous: true });
    expect(client.getQueryState(sessionKey)?.isInvalidated).toBe(true);
    expect(toast.success).toHaveBeenCalledWith("Selamat datang, Ayu Putri.");
  });

  it("reports the login error returned by the server", async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error("Akun tidak aktif."));
    const { wrapper } = setup();
    const { result } = renderHook(() => useLoginMutation(), { wrapper });

    await act(async () => {
      await expect(result.current.mutateAsync({ identifier: "ayu", password: "secret123" })).rejects.toThrow("Akun tidak aktif.");
    });

    expect(toast.error).toHaveBeenCalledWith("Akun tidak aktif.");
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("uses the generic login message for non-Error failures", async () => {
    vi.mocked(authApi.login).mockRejectedValue("network failure");
    const { wrapper } = setup();
    const { result } = renderHook(() => useLoginMutation(), { wrapper });

    await act(async () => {
      await expect(result.current.mutateAsync({ identifier: "ayu", password: "secret123" })).rejects.toBe("network failure");
    });

    expect(toast.error).toHaveBeenCalledWith("Gagal masuk ke akun.");
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("clears local session and private queries when logout succeeds", async () => {
    useAuthStore.getState().setSession({ user });
    vi.mocked(authApi.logout).mockResolvedValue({ loggedOut: true });
    const { client, wrapper } = setup();
    const privateKey = ["reports", "private-test"] as const;
    client.setQueryData(privateKey, [{ id: "private" }]);

    const { result } = renderHook(() => useLogoutMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(useAuthStore.getState().user).toBeNull();
    expect(client.getQueryData(privateKey)).toBeUndefined();
    expect(toast.success).toHaveBeenCalledWith("Anda telah keluar dari sistem.");
  });

  it("still clears the local session and reports a local logout when the API fails", async () => {
    useAuthStore.getState().setSession({ user });
    vi.mocked(authApi.logout).mockRejectedValue(new Error("offline"));
    const { wrapper } = setup();
    const { result } = renderHook(() => useLogoutMutation(), { wrapper });

    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toThrow("offline");
    });

    await waitFor(() => expect(useAuthStore.getState().user).toBeNull());
    expect(toast.success).toHaveBeenCalledWith("Sesi lokal telah dibersihkan.");
  });
});
