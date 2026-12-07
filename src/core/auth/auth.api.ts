import type { ApiResponse } from "@/core/types/api.types";
import type {
  LoginPayload,
  LoginResponse,
  LogoutResponse,
  MeProfile,
  RefreshResponse,
} from "@/core/types/auth.types";
import { api } from "@/core/api/http-client";

export class AuthApi {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await api.post<ApiResponse<LoginResponse>>("/auth/login", payload);
    return res.data.data;
  }

  async refresh(refreshToken: string): Promise<RefreshResponse> {
    const res = await api.post<ApiResponse<RefreshResponse>>("/auth/refresh", {
      refreshToken,
    });
    return res.data.data;
  }

  async logout(refreshToken: string): Promise<LogoutResponse> {
    const res = await api.post<ApiResponse<LogoutResponse>>("/auth/logout", {
      refreshToken,
    });
    return res.data.data;
  }

  async getMe(): Promise<MeProfile> {
    const res = await api.get<ApiResponse<MeProfile>>("/auth/me");
    return res.data.data;
  }
}

export const authApi = new AuthApi();
