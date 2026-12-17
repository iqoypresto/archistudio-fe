import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { areaApi } from "@/workspaces/office/features/projects/api/area.api";
import { api } from "@/core/api/http-client";
import {
  filterAssignableSupervisors,
  resolveAreaPermissions,
} from "@/workspaces/office/features/projects/schemas/area-access";

const SUPERVISORS = [
  { id: "sup-1", name: "Budi (Aktif di Area A)" },
  { id: "sup-2", name: "Andi (Aktif di Project Lain)" },
  { id: "sup-3", name: "Candra" },
];

describe("Frontend Pilihan Penugasan & Role Read-Only (US-24, BR-43)", () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it("[BR-43] pilihan UI mengecualikan petugas area saat ini; overlap periode divalidasi BE", () => {
    const candidatesForAreaB = filterAssignableSupervisors(SUPERVISORS, "sup-1");
    assert.deepEqual(
      candidatesForAreaB.map((item) => item.id),
      ["sup-2", "sup-3"],
    );

    const candidatesForEmptyArea = filterAssignableSupervisors(SUPERVISORS, null);
    assert.equal(candidatesForEmptyArea.length, 3);
  });

  it("[AC-24.2 / BR-03, BR-09] resolveAreaPermissions membatasi SUPERVISOR menjadi baca saja", () => {
    const supervisorPerms = resolveAreaPermissions("SUPERVISOR", {
      status: "BERJALAN",
    });
    assert.deepEqual(supervisorPerms, {
      isSupervisorReadOnly: true,
      isProjectReadOnly: false,
      canViewHistory: false,
      canEditArea: false,
    });

    const adminPerms = resolveAreaPermissions("ADMIN", {
      status: "BERJALAN",
    });
    assert.deepEqual(adminPerms, {
      isSupervisorReadOnly: false,
      isProjectReadOnly: false,
      canViewHistory: true,
      canEditArea: true,
    });
  });

  it("[CR-06.9 / BR-12] resolveAreaPermissions menonaktifkan edit namun mempertahankan riwayat pada project SELESAI", () => {
    const ownerCompletedPerms = resolveAreaPermissions("OWNER", {
      status: "SELESAI",
    });
    assert.equal(ownerCompletedPerms.isProjectReadOnly, true);
    assert.equal(ownerCompletedPerms.canEditArea, false);
    assert.equal(ownerCompletedPerms.canViewHistory, true);

    const adminCompletedPerms = resolveAreaPermissions("ADMIN", {
      status: "SELESAI",
    });
    assert.equal(adminCompletedPerms.isProjectReadOnly, true);
    assert.equal(adminCompletedPerms.canEditArea, false);
    assert.equal(adminCompletedPerms.canViewHistory, true);
  });

  it("[API Client / US-24] areaApi menugaskan supervisor yang sama ke dua area berbeda dan membaca riwayat", async () => {
    const calledUrls: string[] = [];

    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { csrfToken: "test-csrf" } } };
      const url = config.url ?? "";
      const method = (config.method ?? "get").toLowerCase();
      calledUrls.push(`${method.toUpperCase()} ${url}`);

      if (method === "post" && url.endsWith("/assignments")) {
        return {
          data: {
            success: true,
            message: "Penugasan berhasil.",
            data: {
              id: `assign-${calledUrls.length}`,
              supervisorId: "sup-2",
              startDate: "2026-11-19",
              endDate: null,
              supervisor: {
                id: "sup-2",
                name: "Andi",
                username: "andi",
                phone: "081200000002",
                jobTitle: "Supervisor",
              },
            },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (method === "get" && url === "/office/areas/area-a/assignments") {
        return {
          data: {
            success: true,
            message: "Riwayat berhasil diambil.",
            data: [],
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    };

    const first = await areaApi.assignSupervisor("area-a", {
      supervisorId: "sup-2",
      effectiveStartDate: "2026-11-19",
    });
    const second = await areaApi.assignSupervisor("area-b", {
      supervisorId: "sup-2",
      effectiveStartDate: "2026-11-19",
    });
    const history = await areaApi.getAssignmentHistory("area-a");

    assert.equal(first.supervisorId, "sup-2");
    assert.equal(second.supervisorId, "sup-2");
    assert.deepEqual(history, []);
    assert.deepEqual(calledUrls, [
      "POST /office/areas/area-a/assignments",
      "POST /office/areas/area-b/assignments",
      "GET /office/areas/area-a/assignments",
    ]);
  });
});
