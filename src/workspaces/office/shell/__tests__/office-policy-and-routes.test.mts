import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { UserRole } from "@/core/auth/role";
import {
  canAccessOfficeRoute,
  officeCapabilities,
} from "@/workspaces/office/policies/office-access.policy";

const SHARED_OFFICE_ROUTES = [
  "/office/dashboard",
  "/office/finance",
  "/office/members",
  "/office/projects",
  "/office/reports",
  "/office/site-manager-reports",
  "/office/projects/p1/comms/in",
] as const;

const OWNER_ONLY_OFFICE_ROUTES = [
  "/office/hr/freelance/payment",
  "/office/hr/agent/payment",
  "/office/projects/p1/document-out",
] as const;

const ALL_OFFICE_ROUTES = [
  ...SHARED_OFFICE_ROUTES,
  ...OWNER_ONLY_OFFICE_ROUTES,
] as const;

const NON_OFFICE_ROLES: readonly (UserRole | null | undefined)[] = [
  "SITE_MANAGER",
  "SUPERVISOR",
  null,
  undefined,
];

describe("Office route access policy (canAccessOfficeRoute)", () => {
  it("mengizinkan OWNER mengakses seluruh route utama Office", () => {
    for (const route of ALL_OFFICE_ROUTES) {
      assert.equal(canAccessOfficeRoute("OWNER", route), true, `OWNER harus bisa akses ${route}`);
    }
  });

  it("mengizinkan ADMIN pada route operasional Office dan menolak route khusus OWNER", () => {
    for (const route of SHARED_OFFICE_ROUTES) {
      assert.equal(canAccessOfficeRoute("ADMIN", route), true, `ADMIN harus bisa akses ${route}`);
    }

    for (const route of OWNER_ONLY_OFFICE_ROUTES) {
      assert.equal(canAccessOfficeRoute("ADMIN", route), false, `ADMIN harus ditolak pada ${route}`);
    }
  });

  it("tetap menolak ADMIN pada route khusus OWNER meski ada trailing slash, query, atau hash", () => {
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/hr/freelance/payment/?tab=unpaid"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/hr/agent/payment/#summary"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/projects/p1/document-out/detail?v=1"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/projects/p1/comms/in/?search=rab"), true);
  });

  it("menolak SITE_MANAGER, SUPERVISOR, null, dan undefined pada seluruh route Office", () => {
    for (const role of NON_OFFICE_ROLES) {
      for (const route of ALL_OFFICE_ROUTES) {
        assert.equal(
          canAccessOfficeRoute(role, route),
          false,
          `Role ${String(role)} harus ditolak pada ${route}`,
        );
      }
    }
  });

  it("menolak route /office/archive yang telah dihapus pada CR-06.9 untuk semua role", () => {
    assert.equal(canAccessOfficeRoute("OWNER", "/office/archive"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/archive"), false);
  });

  it("memetakan officeCapabilities sesuai matriks peran OWNER, ADMIN, dan non-Office", () => {
    assert.equal(officeCapabilities("OWNER").canManageDrawings, true);
    assert.equal(officeCapabilities("OWNER").canViewArchivedDrawings, true);
    assert.equal(officeCapabilities("OWNER").canManagePrivilegedMembers, true);

    assert.equal(officeCapabilities("ADMIN").canManageProjects, true);
    assert.equal(officeCapabilities("ADMIN").canManageDrawings, false);
    assert.equal(officeCapabilities("ADMIN").canViewArchivedDrawings, false);
    assert.equal(officeCapabilities("ADMIN").canManagePrivilegedMembers, false);

    for (const role of NON_OFFICE_ROLES) {
      assert.equal(officeCapabilities(role).canManageProjects, false);
      assert.equal(officeCapabilities(role).canManageMembers, false);
    }
  });
});
