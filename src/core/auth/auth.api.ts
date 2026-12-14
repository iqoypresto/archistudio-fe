import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { LoginPayload, LoginResponse, LogoutResponse, MeProfile, RefreshResponse } from "@/core/types/auth.types";
class AuthApi {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return (await api.post<ApiResponse<LoginResponse>>("/auth/login", payload)).data.data;
  }
  async refresh(): Promise<RefreshResponse> {
    return (await api.post<ApiResponse<RefreshResponse>>("/auth/refresh")).data.data;
  }
  async logout(): Promise<LogoutResponse> {
    return (await api.post<ApiResponse<LogoutResponse>>("/auth/logout")).data.data;
  }
  async getMe(signal?: AbortSignal): Promise<MeProfile> {
    return (await api.get<ApiResponse<MeProfile>>("/auth/me", { signal })).data.data;
  }
}
export const authApi = new AuthApi();
