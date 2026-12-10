import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiResponse } from "@/core/types/api.types";
import { ApiError } from "./api-error";
import { decodeBinaryApiError } from "./binary-error";

interface RetryConfig extends InternalAxiosRequestConfig { _retry?: boolean; _csrfRetry?: boolean; }
export interface HttpAuthAdapter { clearSession(): void; }
let authAdapter: HttpAuthAdapter | null = null;
export function configureHttpAuthAdapter(adapter: HttpAuthAdapter | null): void { authAdapter = adapter; }
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  withCredentials: true, timeout: 15_000, headers: { "Content-Type": "application/json" },
});
let csrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;
let refreshPromise: Promise<void> | null = null;

export async function getCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken;
  if (!csrfPromise) {
    csrfPromise = api.get<ApiResponse<{ csrfToken: string }>>("/auth/csrf")
      .then((response) => { const value = response.data.data.csrfToken;
        if (typeof value !== "string" || !value) throw new ApiError("CSRF_INVALID", "Verifikasi keamanan tidak tersedia.", 403);
        csrfToken = value; return value; })
      .finally(() => { csrfPromise = null; });
  }
  return csrfPromise;
}
async function refreshSession(): Promise<void> {
  const refresh = async () => {
    csrfToken = null;
    await api.post("/auth/refresh");
  };
  if (typeof navigator !== "undefined" && navigator.locks) {
    await navigator.locks.request("archistudio-auth-refresh", refresh);
  } else await refresh();
}
function sharedRefresh(): Promise<void> {
  if (!refreshPromise) refreshPromise = refreshSession().finally(() => { refreshPromise = null; });
  return refreshPromise;
}
function isAuthPath(url = ""): boolean {
  return ["/auth/login", "/auth/refresh", "/auth/logout", "/auth/csrf"].some((path) => url.includes(path));
}
api.interceptors.request.use(async (config) => {
  if (!["get", "head", "options"].includes(config.method ?? "get")) {
    config.headers.set("X-CSRF-Token", await getCsrfToken());
  }
  return config;
});
api.interceptors.response.use((response) => {
  const data = response.data?.data;
  if (typeof data?.csrfToken === "string") csrfToken = data.csrfToken;
  if (response.config.url?.includes("/auth/logout")) csrfToken = null;
  return response;
}, async (error: AxiosError) => {
  await decodeBinaryApiError(error);
  const parsed = ApiError.fromAxiosError(error);
  const request = error.config as RetryConfig | undefined;
  if (request && parsed.code === "CSRF_INVALID" && !request._csrfRetry) {
    request._csrfRetry = true;
    csrfToken = null;
    return api.request(request);
  }
  if (request && ["ACCESS_TOKEN_EXPIRED", "AUTHENTICATION_REQUIRED"].includes(parsed.code) && !request._retry && !isAuthPath(request.url)) {
    request._retry = true;
    try { await sharedRefresh(); return api.request(request); }
    catch (refreshError) {
      const failure = ApiError.fromAxiosError(refreshError);
      if (failure.statusCode === 401 || failure.code === "ACCOUNT_INACTIVE") authAdapter?.clearSession();
      throw failure;
    }
  }
  if (!isAuthPath(request?.url) && (parsed.statusCode === 401 || parsed.code === "ACCOUNT_INACTIVE")) {
    authAdapter?.clearSession();
  }
  throw parsed;
});
