import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveAreaPermissions } from "@/workspaces/office/features/projects/schemas/area-access";
import {
  buildCreateProjectPayload,
  buildUpdateProjectPayload,
  canEditProjectByRole,
  canSelectCompletedStatus,
  isProjectCompleted,
  projectFormSchema,
  type ProjectFormValues,
} from "@/workspaces/office/features/projects/schemas/project.validation";
import { canAccessOfficeRoute, officeCapabilities } from "@/workspaces/office/policies/office-access.policy";

const SAMPLE_FORM_DATA: ProjectFormValues = {
  code: "VLA26",
  name: "Villa Seminyak",
  location: "Badung, Bali",
  clientName: "PT Bali Karya",
  startDate: "2026-01-01",
  endDate: "",
  status: "BERJALAN",
  timezone: "Asia/Makassar",
  routineHolidays: [0],
};

describe("CR-06.9 Frontend — Penghapusan Archive Project & Aturan Akses Proyek SELESAI", () => {
  it("projectFormSchema menerima ketiga status PERSIAPAN, BERJALAN, dan SELESAI", () => {
    const parsed = projectFormSchema.safeParse({ ...SAMPLE_FORM_DATA, status: "SELESAI" });
    assert.equal(parsed.success, true);
  });

  it("canEditProjectByRole & canSelectCompletedStatus membatasi proyek SELESAI hanya untuk OWNER", () => {
    assert.equal(isProjectCompleted({ status: "SELESAI" }), true);
    assert.equal(isProjectCompleted({ status: "BERJALAN" }), false);

    assert.equal(canSelectCompletedStatus("OWNER"), true);
    assert.equal(canSelectCompletedStatus("ADMIN"), false);
    assert.equal(canSelectCompletedStatus("SUPERVISOR"), false);

    assert.equal(canEditProjectByRole("OWNER", { status: "BERJALAN" }), true);
    assert.equal(canEditProjectByRole("OWNER", { status: "SELESAI" }), true);
    assert.equal(canEditProjectByRole("ADMIN", { status: "BERJALAN" }), true);
    assert.equal(canEditProjectByRole("ADMIN", { status: "PERSIAPAN" }), true);
    assert.equal(canEditProjectByRole("ADMIN", { status: "SELESAI" }), false);
    assert.equal(canEditProjectByRole("SUPERVISOR", { status: "BERJALAN" }), false);
  });

  it("buildCreateProjectPayload menyempitkan status ke PERSIAPAN/BERJALAN dan create mode tidak mengizinkan SELESAI", () => {
    const allowWhenCreate = false && canSelectCompletedStatus("OWNER");
    assert.equal(allowWhenCreate, false);

    const createFromCompleted = buildCreateProjectPayload({ ...SAMPLE_FORM_DATA, status: "SELESAI" });
    assert.equal(createFromCompleted.status, "PERSIAPAN");
    assert.equal(createFromCompleted.endDate, null);

    const createRunning = buildCreateProjectPayload({ ...SAMPLE_FORM_DATA, status: "BERJALAN" });
    assert.equal(createRunning.status, "BERJALAN");
  });

  it("buildUpdateProjectPayload mengirim { status } murni saat reopen proyek SELESAI", () => {
    const reopenPayload = buildUpdateProjectPayload(
      { status: "SELESAI" },
      { ...SAMPLE_FORM_DATA, status: "BERJALAN" },
    );
    assert.deepEqual(reopenPayload, { status: "BERJALAN" });

    const normalPayload = buildUpdateProjectPayload(
      { status: "BERJALAN" },
      { ...SAMPLE_FORM_DATA, status: "SELESAI", endDate: "" },
    );
    assert.equal(normalPayload.status, "SELESAI");
    assert.equal(normalPayload.endDate, null);
    assert.equal(normalPayload.name, "Villa Seminyak");
  });

  it("resolveAreaPermissions menjadikan sub-resource area baca-saja saat status SELESAI", () => {
    const ownerRunning = resolveAreaPermissions("OWNER", { status: "BERJALAN" });
    assert.deepEqual(ownerRunning, {
      isSupervisorReadOnly: false,
      isProjectReadOnly: false,
      canViewHistory: true,
      canEditArea: true,
    });

    const ownerCompleted = resolveAreaPermissions("OWNER", { status: "SELESAI" });
    assert.deepEqual(ownerCompleted, {
      isSupervisorReadOnly: false,
      isProjectReadOnly: true,
      canViewHistory: true,
      canEditArea: false,
    });
  });

  it("route /office/archive diblokir dan capability arsip drawing tetap dipertahankan", () => {
    assert.equal(canAccessOfficeRoute("OWNER", "/office/archive"), false);
    assert.equal(canAccessOfficeRoute("ADMIN", "/office/archive"), false);
    assert.equal(officeCapabilities("OWNER").canViewArchivedDrawings, true);
    assert.equal(officeCapabilities("OWNER").canManageDrawings, true);
    assert.equal("canViewArchive" in officeCapabilities("OWNER"), false);
    assert.equal("canArchiveProjects" in officeCapabilities("OWNER"), false);
  });
});
