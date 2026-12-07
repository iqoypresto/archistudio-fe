"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/shared/components/ui/sonner";
import { clearStoredFileCache } from "@/core/api/file-cache";
import { useAuthStore } from "@/core/auth/auth.store";
import { configureHttpAuthAdapter } from "@/core/api/http-client";
import { registerAuthSessionCleanup } from "@/core/auth/auth.store";

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    configureHttpAuthAdapter({
      getAccessToken: () => useAuthStore.getState().accessToken,
      getRefreshToken: () => useAuthStore.getState().refreshToken,
      setTokens: (accessToken, refreshToken) =>
        useAuthStore.getState().setTokens(accessToken, refreshToken),
      clearSession: () => useAuthStore.getState().clearSession(),
    });
    const unregisterAuthCleanup = registerAuthSessionCleanup(clearStoredFileCache);
    let previousUserId = useAuthStore.getState().user?.id ?? null;
    const unsubscribe = useAuthStore.subscribe((state) => {
      const currentUserId = state.user?.id ?? null;
      if (currentUserId === previousUserId) return;
      previousUserId = currentUserId;
      void queryClient.cancelQueries();
      queryClient.clear();
    });
    return () => {
      unsubscribe();
      unregisterAuthCleanup();
      configureHttpAuthAdapter(null);
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
