export type UserRole = "OWNER" | "ADMIN" | "SITE_MANAGER" | "SUPERVISOR";

/** Mapping label peran di UI agar mudah diubah tanpa migrasi DB (D-07). */
export const ROLE_LABELS: Record<UserRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  SITE_MANAGER: "Site Manager",
  SUPERVISOR: "Supervisor",
};

/** Role operasional lapangan mobile-first (D-03, K-01). */
export function isFieldRole(role?: UserRole | null): boolean {
  return role === "SUPERVISOR" || role === "SITE_MANAGER";
}

export function isOfficeRole(role?: UserRole | null): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function getRoleLabel(role?: UserRole | null): string {
  if (!role) return "Pengguna";
  return ROLE_LABELS[role];
}
