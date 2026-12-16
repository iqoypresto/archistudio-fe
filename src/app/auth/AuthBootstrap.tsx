"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useRouter } from "next/navigation";
import { useMeQuery } from "@/core/auth/auth.hooks";
import { ApiError } from "@/core/api/api-error";
import { isFieldRole } from "@/core/auth/role";
import { getDefaultRouteForRole, useAuthStore } from "@/core/auth/auth.store";
import type { UserRole } from "@/core/types/auth.types";
import { AuthBootstrapFallback, type AuthBootstrapScope } from "./AuthBootstrapFallback";
import { SessionCheckView } from "@/shared/components/auth/SessionCheckView";
import { isSessionCheckFailure } from "@/core/auth/session-check";
import { useSessionRedirect, useSessionWaitLimit } from "@/core/auth/use-session-recovery";

export type AuthScope = AuthBootstrapScope;

function computeRedirectPath(
  scope: AuthScope,
  role: UserRole | null
): string | null {
  if (!role) {
    return scope === "office" || scope === "supervisor" || scope === "site-manager" || scope === "root"
      ? "/login"
      : null;
  }
  if (scope === "guest" || scope === "root") {
    return getDefaultRouteForRole(role);
  }
  if (scope === "office" && isFieldRole(role)) {
    return getDefaultRouteForRole(role);
  }
  if (scope === "supervisor" && role !== "SUPERVISOR") {
    return role === "SITE_MANAGER" ? getDefaultRouteForRole(role) : "/office/dashboard";
  }
  if (scope === "site-manager" && role !== "SITE_MANAGER") {
    return role === "SUPERVISOR" ? getDefaultRouteForRole(role) : "/office/dashboard";
  }
  return null;
}

export function AuthBootstrap({
  scope,
  children,
}: {
  scope: AuthScope;
  children: ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [attempt, setAttempt] = useState(0);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const user = useAuthStore((state) => state.user);
  const hydrateFromStorage = useAuthStore((state) => state.hydrateFromStorage);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  const globalEntry = scope === "root" || scope === "guest";
  const meQuery = useMeQuery(isHydrated, { retryOnMount: globalEntry ? false : undefined });
  const sessionFailed = globalEntry && meQuery.isError && isSessionCheckFailure(meQuery.error);
  const sessionTimedOut = useSessionWaitLimit(globalEntry && (!isHydrated || meQuery.isPending), attempt);

  useLayoutEffect(() => {
    if (!isHydrated) {
      hydrateFromStorage();
    }
  }, [hydrateFromStorage, isHydrated]);

  useLayoutEffect(() => {
    if (meQuery.isSuccess && meQuery.data) {
      setUser(meQuery.data);
    }
  }, [meQuery.data, meQuery.isSuccess, setUser]);

  useEffect(() => {
    if (!meQuery.isError) return;
    const err = meQuery.error;
    if (
      err instanceof ApiError &&
      (err.statusCode === 401 || err.code === "ACCOUNT_INACTIVE")
    ) {
      clearSession();
    }
  }, [clearSession, meQuery.error, meQuery.isError]);

  const activeRole =
    meQuery.isSuccess ? (meQuery.data?.role ?? user?.role ?? null) : null;
  const redirectTarget = isHydrated && !meQuery.isPending && !sessionFailed && !sessionTimedOut
    ? computeRedirectPath(scope, activeRole)
    : null;

  useSessionRedirect(redirectTarget, router.replace, globalEntry);

  async function retrySession() {
    setAttempt(value => value + 1);
    hydrateFromStorage();
    await queryClient.cancelQueries({ queryKey: QUERY_KEYS.auth.me(), exact: true });
    await meQuery.refetch();
  }

  if (sessionFailed || sessionTimedOut) return <SessionCheckView failed onRetry={() => void retrySession()} />;

  const isSyncingUser =
    meQuery.isSuccess &&
    Boolean(meQuery.data) &&
    (!user || user.id !== meQuery.data.id || user.role !== meQuery.data.role);

  const shouldBlockChildren = !isHydrated || meQuery.isPending || isSyncingUser || Boolean(redirectTarget);

  if (shouldBlockChildren) {
    return <AuthBootstrapFallback scope={scope} />;
  }

  return <>{children}</>;
}
