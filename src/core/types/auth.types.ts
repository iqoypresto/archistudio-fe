import type { UserRole } from "@/core/auth/role";

export type { UserRole } from "@/core/auth/role";

export interface AuthUserProfile {
  id: string;
  name: string;
  username: string;
  phone: string;
  role: UserRole;
  jobTitle: string;
}

export interface MeProfile extends AuthUserProfile {
  isActive: boolean;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  csrfToken: string;
  user: AuthUserProfile;
}

export interface RefreshResponse {
  refreshed: boolean;
  csrfToken: string;
}

export interface LogoutResponse {
  loggedOut: boolean;
}
