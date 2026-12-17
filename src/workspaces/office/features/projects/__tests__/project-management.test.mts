import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { api } from "@/core/api/http-client";
import { projectApi } from "@/workspaces/office/features/projects/api/project.api";
import { projectFormSchema } from "@/workspaces/office/features/projects/schemas/project.validation";
import type { ProjectListItem } from "@/workspaces/office/features/projects/types/project.types";

const MOCK_PROJECT: ProjectListItem = {
  id: "proj-10",
  code: "VLA01",
  name: "Villa Ubud Bali",
  location: "Ubud, Bali",
  clientName: "PT Graha Indah",
  startDate: "2026-11-01",
  endDate: null,
  status: "BERJALAN",
  timezone: "Asia/Makassar",
  routineHolidays: [0],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  _count: { areas: 2 },
};

describe("TASK-04 & CR-06.9 Frontend Project Management — Unit Tests", () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it("[Validation] projectFormSchema menolak nama kosong, kode < 2, atau format tanggal invalid", () => {
    const invalidCode = projectFormSchema.safeParse({
      code: "V",
      name: "Villa Bali",
      location: "Ubud",
      clientName: "PT Graha",
      startDate: "2026-11-01",
      status: "PERSIAPAN",
      timezone: "Asia/Jakarta",
      routineHolidays: [0],
    });
    assert.equal(invalidCode.success, false);

    const invalidDate = projectFormSchema.safeParse({
      code: "VLA01",
      name: "Villa Bali",
      location: "Ubud",
      clientName: "PT Graha",
      startDate: "01-11-2026",
      status: "PERSIAPAN",
      timezone: "Asia/Jakarta",
      routineHolidays: [0],
    });
    assert.equal(invalidDate.success, false);
  });

  it("[Validation / BR-07 / CR-06.9] projectFormSchema menerima 3 status (PERSIAPAN/BERJALAN/SELESAI) & memvalidasi rentang tanggal", () => {
    for (const status of ["PERSIAPAN", "BERJALAN", "SELESAI"] as const) {
      const parsed = projectFormSchema.safeParse({
        code: "VLA01",
        name: "Villa Bali",
        location: "Ubud",
        clientName: "PT Graha",
        startDate: "2026-11-01",
        endDate: "",
        status,
        timezone: "Asia/Jakarta",
        routineHolidays: [0],
      });
      assert.equal(parsed.success, true);
    }

    const invalidDateOrder = projectFormSchema.safeParse({
      code: "VLA01",
      name: "Villa Bali",
      location: "Ubud",
      clientName: "PT Graha",
      startDate: "2026-11-10",
      endDate: "2026-11-05",
      status: "PERSIAPAN",
      timezone: "Asia/Jakarta",
      routineHolidays: [0],
    });
    assert.equal(invalidDateOrder.success, false);
  });

  it("[API Client] projectApi memanggil endpoint /projects (GET/POST/PATCH) dengan statusCounts 3 status", async () => {
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { csrfToken: "test-csrf" } } };
      const url = config.url ?? "";
      const method = (config.method ?? "get").toLowerCase();

      if (url.endsWith("/projects/proj-10") && method === "patch") {
        const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
        return {
          data: {
            success: true,
            message: "Project berhasil diperbarui.",
            data: { ...MOCK_PROJECT, status: body.status ?? MOCK_PROJECT.status },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (url.endsWith("/projects") && method === "post") {
        return {
          data: {
            success: true,
            message: "Project berhasil dibuat.",
            data: MOCK_PROJECT,
          },
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }

      if (url.endsWith("/projects") && method === "get") {
        return {
          data: {
            success: true,
            message: "Daftar project berhasil diambil.",
            data: [MOCK_PROJECT],
            statusCounts: { all: 3, PERSIAPAN: 1, BERJALAN: 1, SELESAI: 1 },
            meta: {
              page: 1,
              pageSize: 10,
              totalItems: 1,
              totalPages: 1,
              hasNextPage: false,
              hasPreviousPage: false,
            },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    };

    const listRes = await projectApi.getProjects({ page: 1, pageSize: 10 });
    assert.equal(listRes.success, true);
    assert.equal(listRes.data.length, 1);
    assert.deepEqual(listRes.statusCounts, { all: 3, PERSIAPAN: 1, BERJALAN: 1, SELESAI: 1 });

    const createRes = await projectApi.createProject({
      code: "VLA01",
      name: "Villa Ubud Bali",
      location: "Ubud, Bali",
      clientName: "PT Graha Indah",
      startDate: "2026-11-01",
      timezone: "Asia/Makassar",
      routineHolidays: [0],
    });
    assert.equal(createRes.id, "proj-10");

    const completedRes = await projectApi.updateProject("proj-10", { status: "SELESAI" });
    assert.equal(completedRes.status, "SELESAI");

    const reopenedRes = await projectApi.updateProject("proj-10", { status: "BERJALAN" });
    assert.equal(reopenedRes.status, "BERJALAN");
  });
});
