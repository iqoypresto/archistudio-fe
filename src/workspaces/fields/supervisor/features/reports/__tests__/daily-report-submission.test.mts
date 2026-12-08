import { api } from "@/core/api/http-client";
import { reportFormSchema } from "@/workspaces/fields/supervisor/features/reports/schemas/report.schema";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reportObligationApi } from "../api/report-obligation.api";

describe("TASK-07 Frontend Form Validation & Backend Obligations", () => {
  it("[AC-08.1 / AC-09.1] memvalidasi skema discriminatedUnion WORK vs NO_WORK", () => {
    const invalidWork = reportFormSchema.safeParse({
      reportType: "WORK",
      progressText: "ab",
      obstaclesText: "",
      tomorrowPlanText: "ab",
      weather: "CERAH",
      workerCount: -1,
    });
    assert.equal(invalidWork.success, false);

    const validWork = reportFormSchema.parse({
      reportType: "WORK",
      progressText: "Pemasangan bekisting selesai",
      obstaclesText: "Tidak ada",
      tomorrowPlanText: "Cor kolom lantai 1",
      weather: "BERAWAN",
      workerCount: 12,
    });
    assert.equal(validWork.reportType, "WORK");

    const invalidNoWork = reportFormSchema.safeParse({
      reportType: "NO_WORK",
      noWorkReason: "ab",
    });
    assert.equal(invalidNoWork.success, false);

    const validNoWork = reportFormSchema.parse({
      reportType: "NO_WORK",
      noWorkReason: "Hujan Lebat",
    });
    assert.equal(validNoWork.reportType, "NO_WORK");
  });

  it("[BR-18 / BR-45] memakai tanggal tertua dan status keterlambatan dari BE", async () => {
    const previous = api.defaults.adapter;
    const area = { areaId: "a", timezone: "Asia/Makassar", todayDate: "2026-12-08",
      nextAllowedReportDate: "2026-12-07", wouldBeLate: true };
    api.defaults.adapter = async (config) => {
      assert.equal(config.url, "/fields/supervisor/reports/my-areas-status");
      return { status: 200, statusText: "OK", headers: {}, config, data: { success: true, data: [area] } };
    };
    try {
      const result = await reportObligationApi.getMyAreasStatus();
      assert.deepEqual(result, [area]);
      assert.equal(result[0]?.nextAllowedReportDate, "2026-12-07");
      assert.equal(result[0]?.wouldBeLate, true);
    } finally { api.defaults.adapter = previous; }
  });
});
