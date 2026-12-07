import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ApiResponse } from "@/core/types/api.types";
import type { RefreshResponse } from "@/core/types/auth.types";
import { ApiError } from "./api-error";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export interface HttpAuthAdapter {
  getAccessToken(): string | null;
  getRefreshToken(): string | null;
  setTokens(accessToken: string, refreshToken: string): void;
  clearSession(): void;
}

let authAdapter: HttpAuthAdapter | null = null;

export function configureHttpAuthAdapter(adapter: HttpAuthAdapter | null): void {
  authAdapter = adapter;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

let activeRefreshPromise: Promise<RefreshResponse> | null = null;

function isAuthBypassPath(url?: string): boolean {
  if (!url) return false;
  return url.includes("/auth/login") || url.includes("/auth/refresh");
}

function attachBearerHeader(
  config: InternalAxiosRequestConfig,
  token: string | null
): InternalAxiosRequestConfig {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}

async function performTokenRefresh(): Promise<RefreshResponse> {
  const refreshToken = authAdapter?.getRefreshToken() ?? null;
  if (!refreshToken) {
    throw new ApiError("REFRESH_TOKEN_INVALID", "Sesi tidak ditemukan.", 401);
  }
  const response = await api.post<ApiResponse<RefreshResponse>>(
    "/auth/refresh",
    { refreshToken }
  );
  const tokens = response.data.data;
  authAdapter?.setTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

function getSharedRefreshPromise(): Promise<RefreshResponse> {
  if (!activeRefreshPromise) {
    activeRefreshPromise = performTokenRefresh().finally(() => {
      activeRefreshPromise = null;
    });
  }
  return activeRefreshPromise;
}

async function handleResponseError(error: AxiosError): Promise<unknown> {
  const originalRequest = error.config as RetryableRequestConfig | undefined;
  const parsedError = ApiError.fromAxiosError(error);
  const shouldRefresh =
    parsedError.statusCode === 401 &&
    ["ACCESS_TOKEN_EXPIRED", "AUTHENTICATION_REQUIRED"].includes(parsedError.code) &&
    originalRequest !== undefined &&
    !originalRequest._retry &&
    !isAuthBypassPath(originalRequest.url);

  if (!shouldRefresh) {
    return Promise.reject(parsedError);
  }

  originalRequest._retry = true;
  try {
    const tokens = await getSharedRefreshPromise();
    attachBearerHeader(originalRequest, tokens.accessToken);
    return api.request(originalRequest as AxiosRequestConfig);
  } catch (refreshError) {
    authAdapter?.clearSession();
    return Promise.reject(ApiError.fromAxiosError(refreshError));
  }
}

api.interceptors.request.use((config) => {
  return attachBearerHeader(config, authAdapter?.getAccessToken() ?? null);
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => handleResponseError(error)
);
