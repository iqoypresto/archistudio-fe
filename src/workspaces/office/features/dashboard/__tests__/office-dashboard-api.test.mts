import assert from "node:assert/strict";
import { afterEach, describe, it } from "vitest";
import { api } from "@/core/api/http-client";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { dashboardApi } from "@/workspaces/office/features/dashboard/api/dashboard.api";

interface RecordedRequest {
  url: string;
  params: Record<string, unknown>;
}

describe("Office Dashboard API Client", () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it("getDashboardSummary mengabaikan search kosong dan statusFilter ALL", async () => {
    const calls: RecordedRequest[] = [];

    api.defaults.adapter = async (config) => {
      calls.push({
        url: config.url ?? "",
        params: (config.params ?? {}) as Record<string, unknown>,
      });
      return {
        status: 200,
        statusText: "OK",
        headers: {},
        config,
        data: {
          success: true,
          message: "OK",
          data: {
            targetDate: "2026-12-16",
            metrics: {
              totalProjects: 3,
              activeAreas: 8,
              reportsSubmittedToday: 5,
              lateReports: 1,
            },
            areas: [],
          },
        },
      };
    };

    const result = await dashboardApi.getDashboardSummary({
      search: "   ",
      statusFilter: "ALL",
    });

    assert.equal(result.targetDate, "2026-12-16");
    assert.equal(result.metrics.totalProjects, 3);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], {
      url: "/office/dashboard/summary",
      params: {},
    });
  });

  it("getDashboardSummary meneruskan search non-kosong yang di-trim, date (targetDate), projectId, dan statusFilter", async () => {
    const calls: RecordedRequest[] = [];

    api.defaults.adapter = async (config) => {
      calls.push({
        url: config.url ?? "",
        params: (config.params ?? {}) as Record<string, unknown>,
      });
      return {
        status: 200,
        statusText: "OK",
        headers: {},
        config,
        data: {
          success: true,
          message: "OK",
          data: {
            targetDate: "2026-12-16",
            metrics: {
              totalProjects: 1,
              activeAreas: 2,
              reportsSubmittedToday: 2,
              lateReports: 1,
            },
            areas: [],
          },
        },
      };
    };

    const result = await dashboardApi.getDashboardSummary({
      projectId: "proj-1",
      date: "2026-12-16",
      statusFilter: "LATE",
      search: "  Tower A  ",
    });

    assert.equal(result.targetDate, "2026-12-16");
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], {
      url: "/office/dashboard/summary",
      params: {
        search: "Tower A",
        projectId: "proj-1",
        date: "2026-12-16",
        statusFilter: "LATE",
      },
    });
  });

  it("getSupervisorLatenessView meneruskan tier FAIR, projectId, dateFrom, dan dateTo", async () => {
    const calls: RecordedRequest[] = [];

    api.defaults.adapter = async (config) => {
      calls.push({
        url: config.url ?? "",
        params: (config.params ?? {}) as Record<string, unknown>,
      });
      return {
        status: 200,
        statusText: "OK",
        headers: {},
        config,
        data: {
          success: true,
          message: "OK",
          data: [
            {
              disciplineTier: "FAIR",
              supervisorId: "spv-1",
              supervisorName: "Budi Santoso",
              supervisorUsername: "budi",
              totalReports: 10,
              onTimeCount: 7,
              lateCount: 3,
              onTimePercentage: 70,
            },
          ],
          summary: {
            totalSubmitted: 10,
            avgRate: 70,
            needsAttentionCount: 0,
          },
        },
      };
    };

    const result = await dashboardApi.getSupervisorLatenessView({
      tier: "FAIR",
      projectId: "proj-1",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-16",
    });

    assert.equal(result.data.length, 1);
    assert.equal(result.data[0]?.disciplineTier, "FAIR");
    assert.equal(result.summary.avgRate, 70);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], {
      url: "/office/dashboard/supervisor-lateness",
      params: {
        tier: "FAIR",
        projectId: "proj-1",
        dateFrom: "2026-12-01",
        dateTo: "2026-12-16",
      },
    });
  });

  it("getSupervisorLateness returns the item array and applies the empty filter defaults", async () => {
    const calls: RecordedRequest[] = [];

    api.defaults.adapter = async (config) => {
      calls.push({ url: config.url ?? "", params: (config.params ?? {}) as Record<string, unknown> });
      return {
        status: 200,
        statusText: "OK",
        headers: {},
        config,
        data: {
          success: true,
          message: "OK",
          data: [{ disciplineTier: "GOOD", supervisorId: "spv-2", supervisorName: "Sari", supervisorUsername: "sari", totalReports: 5, onTimeCount: 5, lateCount: 0, onTimePercentage: 100 }],
        },
      };
    };

    const result = await dashboardApi.getSupervisorLateness();

    assert.equal(result.length, 1);
    assert.equal(result[0]?.supervisorName, "Sari");
    assert.deepEqual(calls[0], { url: "/office/dashboard/supervisor-lateness", params: {} });
  });

  it("scopedPlaceholder pada supervisorLateness mempertahankan data saat tier/tanggal berubah dalam project yang sama", () => {
    const policy = { fields: ["tier", "tierFilter", "dateFrom", "dateTo"] };
    const previousKey = QUERY_KEYS.dashboard.supervisorLateness({
      tier: "ALL",
      projectId: "proj-1",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-15",
    });
    const nextFilterKey = QUERY_KEYS.dashboard.supervisorLateness({
      tier: "FAIR",
      projectId: "proj-1",
      dateFrom: "2026-12-05",
      dateTo: "2026-12-16",
    });
    const otherProjectKey = QUERY_KEYS.dashboard.supervisorLateness({
      tier: "FAIR",
      projectId: "proj-2",
      dateFrom: "2026-12-05",
      dateTo: "2026-12-16",
    });

    const cached = { data: [], summary: { totalSubmitted: 0, avgRate: 0, needsAttentionCount: 0 } };
    const previousQuery = { queryKey: previousKey, state: { status: "success" } };

    assert.equal(scopedPlaceholder(nextFilterKey, policy)(cached, previousQuery), cached);
    assert.equal(scopedPlaceholder(otherProjectKey, policy)(cached, previousQuery), undefined);
  });
});
