import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SUPERVISOR_BOTTOM_TABS } from "@/workspaces/fields/supervisor/shell/supervisor-nav.config";
import { getGlobalNavGroups, getProjectNavGroups } from "@/app/navigation/workspace-nav.config";
import { api } from "@/core/api/http-client";
import { apiSurfacePath } from "@/core/api/api-surface";
import { projectApi } from "@/workspaces/office/features/projects/api/project.api";
import { getDefaultRouteForRole } from "@/core/auth/auth.store";

describe("TASK-22 frontend route surfaces (AC-23.1, AC-23.2, BR-03, BR-40)", () => {
  it("normalizes API paths under the requested surface", () => {
    assert.equal(apiSurfacePath("office", "/projects"), "/office/projects");
    assert.equal(apiSurfacePath("fields/supervisor", "reports/my-areas-status"), "/fields/supervisor/reports/my-areas-status");
  });

  it("routes users to the canonical home URL for their role", () => {
    assert.equal(getDefaultRouteForRole("OWNER"), "/office/dashboard");
    assert.equal(getDefaultRouteForRole("ADMIN"), "/office/dashboard");
    assert.equal(getDefaultRouteForRole("SUPERVISOR"), "/fields/supervisor/home");
    assert.equal(getDefaultRouteForRole("SITE_MANAGER"), "/fields/site-manager/home");
  });

  it("provides five canonical Field bottom-navigation tabs", () => {
    assert.deepEqual(SUPERVISOR_BOTTOM_TABS.map(({ href, label }) => [href, label]), [
      ["/fields/supervisor/home", "Beranda"],
      ["/fields/supervisor/reports", "Laporan"],
      ["/fields/supervisor/history", "Riwayat"],
      ["/fields/supervisor/projects", "Project"],
      ["/fields/supervisor/finance", "Biaya"],
    ]);
  });

  it("keeps global and project navigation inside each role surface without /office/archive", () => {
    const fieldHrefs = getGlobalNavGroups("SUPERVISOR").flatMap((group) => group.items.map((item) => item.href));
    const officeHrefs = getGlobalNavGroups("OWNER").flatMap((group) => group.items.map((item) => item.href));
    assert.ok(fieldHrefs.every((href) => href.startsWith("/fields/supervisor/")));
    assert.ok(officeHrefs.every((href) => href.startsWith("/office/")));
    assert.equal(officeHrefs.includes("/office/archive"), false);
    assert.ok(getProjectNavGroups("p-1", "SUPERVISOR")[0].items.every((item) => item.href.startsWith("/fields/supervisor/")));
    assert.ok(getProjectNavGroups("p-1", "OWNER")[0].items.every((item) => item.href.startsWith("/office/")));
  });

  it("uses the canonical API namespace for Office and Field project lists", async () => {
    const originalAdapter = api.defaults.adapter;
    const requestedUrls: string[] = [];
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { csrfToken: "test-csrf" } } };
      requestedUrls.push(config.url ?? "");
      return {
        data: {
          success: true,
          message: "ok",
          data: [],
          meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false },
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };
    try {
      await projectApi.getProjects({ page: 1, pageSize: 10 }, "office");
      await projectApi.getProjects({ page: 1, pageSize: 10 }, "fields/supervisor");
    } finally {
      api.defaults.adapter = originalAdapter;
    }
    assert.ok(requestedUrls[0]?.endsWith("/office/projects"));
    assert.ok(requestedUrls[1]?.endsWith("/fields/supervisor/projects"));
  });
});
