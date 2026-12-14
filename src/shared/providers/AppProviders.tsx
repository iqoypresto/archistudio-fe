"use client";
import { listenForLogout } from "@/core/auth/auth-lifecycle";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/shared/components/ui/sonner";
import { clearStoredFileCache } from "@/core/api/file-cache";
import { useAuthStore } from "@/core/auth/auth.store";
import { configureHttpAuthAdapter } from "@/core/api/http-client";
import { registerAuthSessionCleanup } from "@/core/auth/auth.store";
import { resetObservedSession } from "@/core/auth/query-session-cleanup";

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
      clearSession: () => useAuthStore.getState().clearSession(),
    });
    const unlistenLogout = listenForLogout(() => useAuthStore.getState().clearSession(false));
    const unregisterAuthCleanup = registerAuthSessionCleanup(clearStoredFileCache);
    let previousUserId = useAuthStore.getState().user?.id ?? null;
    const unsubscribe = useAuthStore.subscribe((state) => {
      const currentUserId = state.user?.id ?? null;
      if (currentUserId === previousUserId) return;
      const hadUser = previousUserId !== null;
      previousUserId = currentUserId;
      if (!hadUser) return;
      resetObservedSession(queryClient);
    });
    return () => {
      unlistenLogout();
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
