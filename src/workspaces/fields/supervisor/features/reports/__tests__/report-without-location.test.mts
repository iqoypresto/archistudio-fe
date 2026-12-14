import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildDefaultReportValues, buildSubmitReportPayload, reportFormSchema } from "../schemas/report.schema";

describe("Laporan harian tanpa lokasi pekerjaan", () => {
  it("mengabaikan lokasi dari isian lama dan tidak memasukkannya ke payload", () => {
    const values = reportFormSchema.parse({ reportType: "NO_WORK", noWorkReason: "Hujan lebat",
      locationText: "Catatan yang sudah tidak digunakan" });
    assert.equal("locationText" in values, false);
    assert.equal("locationText" in buildDefaultReportValues(), false);
    const payload = buildSubmitReportPayload({ areaId: "area", reportDate: "2026-12-13", values, photos: [] });
    assert.equal("locationText" in payload, false);
    assert.equal(payload.noWorkReason, "Hujan lebat");
  });
});
