import { beforeEach, describe, expect, it, vi } from "vitest";
import { compressReportImage } from "../prepare-report-image";
import { readPhotoTakenAt } from "../report-photo-exif";
import { prepareReportPhotoFile } from "../prepare-report-photo";

vi.mock("../prepare-report-image", () => ({ compressReportImage: vi.fn() }));
vi.mock("../report-photo-exif", () => ({ readPhotoTakenAt: vi.fn() }));

const makeFile = (name: string, type = "image/jpeg") => new File(["photo"], name, { type });

describe("prepareReportPhotoFile", () => {
  beforeEach(() => {
    vi.mocked(readPhotoTakenAt).mockResolvedValue({ status: "read", takenAt: "2026-12-23T08:00:00.000Z", sourceTag: "DateTimeOriginal" });
    vi.mocked(compressReportImage).mockImplementation(async (file) => file);
  });

  it("reads the capture time and compresses ordinary images", async () => {
    const file = makeFile("site.jpg");
    const prepared = makeFile("site-compressed.jpg");

    vi.mocked(compressReportImage).mockResolvedValue(prepared);

    await expect(prepareReportPhotoFile(file, "image/jpeg")).resolves.toEqual({
      file: prepared,
      takenAt: "2026-12-23T08:00:00.000Z",
    });
    expect(readPhotoTakenAt).toHaveBeenCalledWith(file);
    expect(compressReportImage).toHaveBeenCalledWith(file, "image/jpeg", undefined);
  });

  it.each(["image/heic", "image/heif"])("keeps %s unchanged", async (contentType) => {
    const file = makeFile("site.heic", contentType);

    await expect(prepareReportPhotoFile(file, contentType)).resolves.toEqual({
      file,
      takenAt: "2026-12-23T08:00:00.000Z",
    });
    expect(compressReportImage).not.toHaveBeenCalled();
  });

  it("throws immediately when the signal was already aborted", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(prepareReportPhotoFile(makeFile("site.jpg"), "image/jpeg", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(readPhotoTakenAt).not.toHaveBeenCalled();
  });

  it("stops after reading EXIF when cancellation arrives", async () => {
    const controller = new AbortController();
    vi.mocked(readPhotoTakenAt).mockImplementation(async () => {
      controller.abort();
      return { status: "missing-date", takenAt: null };
    });

    await expect(prepareReportPhotoFile(makeFile("site.jpg"), "image/jpeg", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(compressReportImage).not.toHaveBeenCalled();
  });

  it("stops after compression when cancellation arrives", async () => {
    const controller = new AbortController();
    vi.mocked(compressReportImage).mockImplementation(async (file) => {
      controller.abort();
      return file;
    });

    await expect(prepareReportPhotoFile(makeFile("site.jpg"), "image/jpeg", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  });
});
