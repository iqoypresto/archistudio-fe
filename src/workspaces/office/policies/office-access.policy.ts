import { isOfficeRole } from "@/core/auth/role";
import type { UserRole } from "@/core/auth/role";

export interface OfficeCapabilities {
  canManageProjects: boolean;
  canManageDrawings: boolean;
  canViewArchivedDrawings: boolean;
  canManageMembers: boolean;
  canManagePrivilegedMembers: boolean;
}

const NO_OFFICE_CAPABILITIES: OfficeCapabilities = {
  canManageProjects: false,
  canManageDrawings: false,
  canViewArchivedDrawings: false,
  canManageMembers: false,
  canManagePrivilegedMembers: false,
};

const OWNER_CAPABILITIES: OfficeCapabilities = {
  canManageProjects: true,
  canManageDrawings: true,
  canViewArchivedDrawings: true,
  canManageMembers: true,
  canManagePrivilegedMembers: true,
};

const ADMIN_CAPABILITIES: OfficeCapabilities = {
  canManageProjects: true,
  canManageDrawings: false,
  canViewArchivedDrawings: false,
  canManageMembers: true,
  canManagePrivilegedMembers: false,
};

export function officeCapabilities(role?: UserRole | null): OfficeCapabilities {
  if (role === "OWNER") return OWNER_CAPABILITIES;
  if (role === "ADMIN") return ADMIN_CAPABILITIES;
  return NO_OFFICE_CAPABILITIES;
}

export function canAccessOfficeRoute(role: UserRole | null | undefined, pathname: string): boolean {
  if (!isOfficeRole(role)) return false;

  const path = pathname.split(/[?#]/, 1)[0]?.replace(/\/+$/, "") || "/";
  if (path === "/office/archive" || path.startsWith("/office/archive/")) return false;
  if (role === "OWNER") return true;

  const ownerOnlyRoute =
    path === "/office/hr" ||
    path.startsWith("/office/hr/") ||
    /^\/office\/projects\/[^/]+\/document-out(?:\/.*)?$/.test(path);

  return !ownerOnlyRoute;
}
