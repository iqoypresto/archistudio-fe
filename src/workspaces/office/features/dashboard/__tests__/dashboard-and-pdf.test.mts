import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { api } from "@/core/api/http-client";
import { pdfExportApi } from "@/workspaces/office/features/daily-reports/api/pdf-export.api";
import { canPreviewProjectFile } from "@/shared/components/files/project-file.utils";
import {
  calculateOnTimePercentage,
  resolveAreaStatusBadgeTone,
} from "@/workspaces/office/features/dashboard/schemas/dashboard.validation";

describe("TASK-08 Frontend Dashboard Monitoring & Export PDF", () => {
  it("[BR-21] calculateOnTimePercentage menghitung persentase ketepatan waktu dengan benar", () => {
    assert.equal(calculateOnTimePercentage(0, 0), 100);
    assert.equal(calculateOnTimePercentage(5, 10), 50);
    assert.equal(calculateOnTimePercentage(8, 10), 80);
    assert.equal(calculateOnTimePercentage(10, 10), 100);
  });

  it("[BR-11 / BR-18 / Wave 1A] resolveAreaStatusBadgeTone memetakan semua status harian area termasuk belum ditugaskan & di luar jadwal", () => {
    assert.equal(resolveAreaStatusBadgeTone("TERKIRIM"), "success");
    assert.equal(resolveAreaStatusBadgeTone("TERLAMBAT"), "warning");
    assert.equal(resolveAreaStatusBadgeTone("BELUM_DITUGASKAN"), "warning");
    assert.equal(resolveAreaStatusBadgeTone("BELUM_LAPOR"), "danger");
    assert.equal(resolveAreaStatusBadgeTone("LIBUR_RUTIN"), "muted");
    assert.equal(resolveAreaStatusBadgeTone("DI_LUAR_JADWAL"), "muted");
  });

  it("[AC-27.1 / BR-30] menampilkan error API dan area yang belum lengkap pada respons Blob", async () => {
    const previous = api.defaults.adapter;
    api.defaults.adapter = async (config) => ({
      config,
      status: 409,
      statusText: "Conflict",
      headers: {},
      data: new Blob([JSON.stringify({ success: false, error: {
        code: "DAILY_REPORTS_INCOMPLETE",
        message: "PDF belum dapat dibuat.",
        fields: { missingAreas: ["A — Struktur"] },
      } })], { type: "application/json" }),
    });
    try {
      await assert.rejects(pdfExportApi.downloadDailyReportPdf({ projectId: "project-1", date: "2026-11-16" }),
        (error: unknown) => error instanceof Error && error.message === "PDF belum dapat dibuat." &&
          "fields" in error && Array.isArray(error.fields) && error.fields[0]?.message === "A — Struktur");
    } finally {
      api.defaults.adapter = previous;
    }
  });

  it("[AC-27.1] fetchDailyReportPdf mengembalikan Blob PDF dan nama file dari Content-Disposition atau fallback", async () => {
    const previous = api.defaults.adapter;
    api.defaults.adapter = async (config) => ({
      config,
      status: 200,
      statusText: "OK",
      headers: { "content-disposition": 'attachment; filename="LH-PRJ1-20261116.pdf"' },
      data: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
    });
    try {
      const generated = await pdfExportApi.fetchDailyReportPdf({
        projectId: "project-1", date: "2026-11-16", projectCode: "PRJ1",
      });
      assert.equal(generated.fileName, "LH-PRJ1-20261116.pdf");
      assert.equal(generated.blob.type, "application/pdf");
      assert.ok(generated.blob.size > 0);
    } finally {
      api.defaults.adapter = previous;
    }
  });

  it("canPreviewProjectFile hanya mengizinkan PDF dan gambar yang didukung viewer", () => {
    const base = { id: "f1", fileName: "doc", sizeBytes: 100, uploadedAt: null, contentPath: "/files/1" };
    assert.equal(canPreviewProjectFile({ ...base, mimeType: "application/pdf" }), true);
    assert.equal(canPreviewProjectFile({ ...base, mimeType: "image/jpeg" }), true);
    assert.equal(canPreviewProjectFile({ ...base, mimeType: "image/png" }), true);
    assert.equal(canPreviewProjectFile({ ...base, mimeType: "image/webp" }), true);
    assert.equal(
      canPreviewProjectFile({
        ...base,
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
      false,
    );
  });
});
