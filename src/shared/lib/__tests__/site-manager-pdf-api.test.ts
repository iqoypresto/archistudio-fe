import { describe, expect, it, vi } from "vitest";
import { getSiteManagerPdf } from "@/shared/api/site-manager-pdf.api";
const get = vi.hoisted(() => vi.fn());
vi.mock("@/core/api/http-client", () => ({ api: { get } }));

describe("Site Manager PDF download contract", () => {
  it.each([
    [undefined, "laporan-sm-a/b.pdf"],
    ['attachment; filename="report.pdf"', "report.pdf"],
    ["attachment; filename*=UTF-8''Laporan%20Februari.pdf", "Laporan Februari.pdf"],
    ["attachment; filename*=UTF-8''%broken.pdf", "%broken.pdf"],
    ["attachment", "laporan-sm-a/b.pdf"],
    ['attachment; filename=""', "laporan-sm-a/b.pdf"],
  ])("extracts filename from %s", async (disposition, name) => {
    const blob = new Blob(["pdf"], { type: "application/pdf" });
    get.mockResolvedValueOnce({ data: blob, headers: { "content-disposition": disposition } });
    const signal = new AbortController().signal;
    await expect(getSiteManagerPdf("a/b", "office", signal)).resolves.toEqual({ blob, fileName: name });
    expect(get).toHaveBeenLastCalledWith("/office/site-manager/reports/a%2Fb/pdf", { responseType: "blob", timeout: 75000, signal });
  });

  it("rejects a non PDF result on the fields surface", async () => {
    get.mockResolvedValueOnce({ data: new Blob(["error"], { type: "application/json" }), headers: {} });
    const signal = new AbortController().signal;
    await expect(getSiteManagerPdf("r", "fields/site-manager", signal)).rejects.toThrow("Berkas PDF belum dapat dibuat. Coba kembali.");
    expect(get).toHaveBeenLastCalledWith("/fields/site-manager/reports/r/pdf", expect.objectContaining({ signal }));
  });

  it("propagates transport errors", async () => {
    const error = new Error("cancelled");
    get.mockRejectedValueOnce(error);
    await expect(getSiteManagerPdf("r", "office", new AbortController().signal)).rejects.toBe(error);
  });
});
