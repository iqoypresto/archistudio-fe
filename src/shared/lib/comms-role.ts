import type { UserRole } from "@/core/auth/role";

/** Role yang dapat membaca Comms In & Out (BR-35, K-02). */
export const COMMS_ALLOWED_ROLES: readonly UserRole[] = [
  "OWNER",
  "ADMIN",
  "SITE_MANAGER",
  "SUPERVISOR",
];

export const COMMS_MUTATION_ROLES: readonly UserRole[] = ["OWNER", "ADMIN"];

export function isCommsAllowedRole(role?: UserRole | null): boolean {
  return Boolean(role && COMMS_ALLOWED_ROLES.includes(role));
}

export function isCommsMutationAllowedRole(role?: UserRole | null): boolean {
  return Boolean(role && COMMS_MUTATION_ROLES.includes(role));
}
