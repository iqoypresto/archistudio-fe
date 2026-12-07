import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getOfficeProjectDetailHref,
} from "@/workspaces/office/shell/floating-add-project.helpers";
import { canAccessOfficeRoute, officeCapabilities } from "@/workspaces/office/policies/office-access.policy";

describe("Office access policy", () => {
  it("memberi capability proyek dan anggota kepada Owner dan Admin, dengan mutasi terbatas", () => {
    assert.deepEqual(officeCapabilities("OWNER"), {
      canManageProjects: true,
      canViewArchive: true,
      canArchiveProjects: true,
      canManageDrawings: true,
      canViewArchivedDrawings: true,
      canManageMembers: true,
      canManagePrivilegedMembers: true,
    });
    assert.deepEqual(officeCapabilities("ADMIN"), {
      canManageProjects: true,
      canViewArchive: true,
      canArchiveProjects: false,
      canManageDrawings: false,
      canViewArchivedDrawings: false,
      canManageMembers: true,
      canManagePrivilegedMembers: false,
    });
    assert.equal(officeCapabilities("SITE_MANAGER").canManageProjects, false);
    assert.equal(officeCapabilities(undefined).canManageMembers, false);
  });

  it("membatasi Office HR dan Document Out hanya untuk Owner", () => {
    assert.equal(canAccessOfficeRoute("OWNER", "/office/hr/freelance/payment"), true);
    assert.equal(canAccessOfficeRoute("OWNER", "/office/projects/p-42/document-out"), true);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/dashboard"), true);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/hr/agent/payment"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/projects/p-42/document-out?tab=BAST"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/projects/p-42/document-in/reports/daily"), true);
    assert.equal(canAccessOfficeRoute("SUPERVISOR", "/office/dashboard"), false);
  });

  it("membentuk route detail proyek kanonis pada Office surface", () => {
    assert.equal(getOfficeProjectDetailHref("proj-42"), "/office/projects/proj-42");
  });
});
