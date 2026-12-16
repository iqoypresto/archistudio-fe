import { armFieldsEntry } from "./fields-entry.store";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/core/auth/auth.api";
import { useAuthStore } from "@/core/auth/auth.store";
import type { LoginPayload } from "@/core/types/auth.types";
import { clearPrivateQueryState } from "./query-session-cleanup";


export function useMeQuery(enabled = true, options: { retryOnMount?: boolean } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.auth.me(),
    queryFn: ({ signal }) => authApi.getMe(signal),
    enabled,
    retry: false,
    retryOnMount: options.retryOnMount,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: async (data) => {
      clearPrivateQueryState(queryClient);
      armFieldsEntry(data.user.role, data.user.id);
      setSession({
        user: data.user,
      });
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.all });
      toast.success(`Selamat datang, ${data.user.name}.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Gagal masuk ke akun.");
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: async () => {
      return authApi.logout();
    },
    onSettled: async () => {
      clearSession();
      clearPrivateQueryState(queryClient);
    },
    onSuccess: () => {
      toast.success("Anda telah keluar dari sistem.");
    },
    onError: () => {
      toast.success("Sesi lokal telah dibersihkan.");
    },
  });
}
