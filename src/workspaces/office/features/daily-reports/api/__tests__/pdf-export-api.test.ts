import { beforeEach, describe, expect, it, vi } from "vitest";
import { pdfExportApi } from "../pdf-export.api";
import { ApiError } from "@/core/api/api-error";
const mocks = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: mocks.get } }));
vi.mock("@/shared/lib/download", () => ({ saveBlob: mocks.save }));
const daily = { projectId: "p", date: "2026-02-02" };
const monthly = { projectId: "p", month: "2026-02" };
const range = { projectId: "p", fromDate: "2026-02-01", toDate: "2026-02-28" };
describe("Office PDF transport", () => {
  beforeEach(() => mocks.get.mockResolvedValue({ status: 200, data: new Blob(["PDF"]), headers: {} }));
  it.each([
    [() => pdfExportApi.fetchSingleReportPdf("r"), "/office/reports/r/pdf", {}, "laporan-harian.pdf"],
    [() => pdfExportApi.fetchSingleReportPdf("r", "LH/ P #1"), "/office/reports/r/pdf", {}, "LH-P-1.pdf"],
    [() => pdfExportApi.fetchSingleReportPdf("r", "!!!"), "/office/reports/r/pdf", {}, "laporan-harian.pdf"],
    [() => pdfExportApi.fetchDailyReportPdf(daily), "/office/exports/daily-report-pdf", daily, "LH-PROJ-20260202.pdf"],
    [() => pdfExportApi.fetchDailyReportPdf({ ...daily, projectCode: "P" }), "/office/exports/daily-report-pdf", daily, "LH-P-20260202.pdf"],
    [() => pdfExportApi.fetchMonthlyReportPdf(monthly), "/office/exports/monthly-report-pdf", monthly, "laporan-bulanan-2026-02.pdf"],
    [() => pdfExportApi.fetchDailyReportRangePdf(range), "/office/exports/daily-report-range-pdf", range, "laporan-harian-2026-02-01-2026-02-28.pdf"],
  ] as const)("fetches PDF with an appropriate fallback filename", async (request, path, params, fileName) => {
    const generated = await request(); expect(generated.fileName).toBe(fileName); expect(generated.blob.type).toBe("application/pdf");
    expect(await generated.blob.text()).toBe("PDF");
    expect(mocks.get).toHaveBeenCalledWith(path, expect.objectContaining({ params, responseType: "blob", timeout: 75000 }));
    expect(mocks.get.mock.calls[0][1].validateStatus(500)).toBe(true);
  });
  it.each([
    [() => pdfExportApi.downloadSingleReportPdf("r", "R1"), "R1.pdf"],
    [() => pdfExportApi.downloadDailyReportPdf(daily), "LH-PROJ-20260202.pdf"],
    [() => pdfExportApi.downloadDailyReportPdf({ ...daily, projectCode: "P" }), "LH-P-20260202.pdf"],
    [() => pdfExportApi.downloadMonthlyReportPdf(monthly), "laporan-bulanan-2026-02.pdf"],
    [() => pdfExportApi.downloadDailyReportRangePdf(range), "laporan-harian-2026-02-01-2026-02-28.pdf"],
  ] as const)("passes completed PDFs to the browser download helper", async (request, name) => {
    await request(); expect(mocks.save).toHaveBeenCalledWith(expect.any(Blob), name);
  });
  it("preserves server filenames and unwraps monthly summaries", async () => {
    mocks.get.mockResolvedValueOnce({ status: 200, data: new Blob(["pdf"]), headers: { "content-disposition": 'attachment; filename="server.pdf"' } });
    await expect(pdfExportApi.fetchMonthlyReportPdf(monthly)).resolves.toMatchObject({ fileName: "server.pdf" });
    const summary = { month: "2026-02", areas: [] }; mocks.get.mockResolvedValueOnce({ data: { data: summary } });
    await expect(pdfExportApi.getMonthlyReportSummary(monthly)).resolves.toBe(summary);
    expect(mocks.get).toHaveBeenLastCalledWith("/office/exports/monthly-report-summary", { params: monthly });
  });
  it("preserves structured API validation failures returned as blobs", async () => {
    mocks.get.mockResolvedValueOnce({ status: 409, data: new Blob([JSON.stringify({ error: { code: "MISSING_REPORTS", message: "Incomplete", fields: { missingAreas: ["Area A", "Area B"] } } })]) });
    await expect(pdfExportApi.fetchDailyReportPdf(daily)).rejects.toMatchObject({ code: "MISSING_REPORTS", message: "Incomplete", statusCode: 409, fields: [{ field: "missingAreas", message: "Area A" }, { field: "missingAreas", message: "Area B" }] });
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it.each(["not json", "{}", '{"error":{}}'])("returns a generic API failure for incomplete error bodies %s", async (body) => {
    mocks.get.mockResolvedValueOnce({ status: 500, data: new Blob([body]) });
    await expect(pdfExportApi.fetchDailyReportPdf(daily)).rejects.toEqual(new ApiError("UNKNOWN_ERROR", "Gagal membuat PDF.", 500, []));
  });
});
