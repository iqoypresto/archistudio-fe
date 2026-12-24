import { describe, expect, it } from "vitest";
import { managerReportSchema, validateManagerFile, validateManagerPhotos, type ManagerPhoto } from "../schemas/manager-report.schema";
const photo: ManagerPhoto = { id: "p", name: "proof.png", caption: "Proof", storedFileId: "f", progress: 100 };
describe("Manager report validation boundaries", () => {
  it("rejects missing photos and preparation that is unfinished or failed", () => {
    expect(validateManagerPhotos([])).toBe("Sertakan 1–20 foto.");
    expect(validateManagerPhotos([{ ...photo, preparing: true }])).toBe("Tunggu persiapan foto selesai.");
    expect(validateManagerPhotos([{ ...photo, preparationFailed: true }])).toBe("Coba lagi persiapan foto yang gagal atau pilih ulang foto.");
  });
  it("rejects empty files and oversized supported images", () => {
    expect(validateManagerFile(new File([], "empty.png", { type: "image/png" }))).toBe(false);
    expect(validateManagerFile(new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", { type: "image/png" }))).toBe(false);
    expect(validateManagerPhotos([{ ...photo, storedFileId: undefined, file: new File(["text"], "proof.txt", { type: "text/plain" }) }])).toBe("Foto harus JPG, PNG, WebP dan maksimal 5 MB.");
  });
  it("enforces block counts and per-block limits before the total text budget", () => {
    const values = { areaId: "11111111-1111-4111-8111-111111111111", eventDate: "2026-12-23", bodyBlocks: [{ type: "paragraph", text: "Valid" }] };
    expect(managerReportSchema.safeParse({ ...values, bodyBlocks: [] }).success).toBe(false);
    expect(managerReportSchema.safeParse({ ...values, bodyBlocks: Array.from({ length: 51 }, () => ({ type: "bullet", text: "A" })) }).success).toBe(false);
    expect(managerReportSchema.safeParse({ ...values, bodyBlocks: [{ type: "paragraph", text: "A".repeat(5001) }] }).success).toBe(false);
    expect(managerReportSchema.safeParse({ ...values, bodyBlocks: [{ type: "bullet", text: "   " }] }).success).toBe(false);
  });
});
