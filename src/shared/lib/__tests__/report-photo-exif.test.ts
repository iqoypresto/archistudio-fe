import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ parse: vi.fn(), exposeNamed: true, exposeDefault: false }));

vi.mock("exifr", () => ({
  get parse() { return mocks.exposeNamed ? mocks.parse : undefined; },
  get default() { return mocks.exposeDefault ? { parse: mocks.parse } : undefined; },
}));

import { normalizeExifTimestamp, readPhotoTakenAt } from "../report-photo-exif";

const makeFile = (name = "site.jpg", type = "image/jpeg") => new File([new Uint8Array([1, 2, 3])], name, { type });

describe("normalizeExifTimestamp", () => {
  it("returns null for missing metadata", () => {
    expect(normalizeExifTimestamp(undefined)).toBeNull();
    expect(normalizeExifTimestamp(null)).toBeNull();
    expect(normalizeExifTimestamp({})).toBeNull();
  });

  it("normalizes the original timestamp and offset", () => {
    expect(normalizeExifTimestamp({ DateTimeOriginal: " 2026:12:23 12:30:40.12 ", OffsetTimeOriginal: "+0700" }))
      .toBe("2026-12-23T12:30:40.12+07:00");
    expect(normalizeExifTimestamp({ DateTimeOriginal: "2026:12:23 12:30:40", OffsetTimeOriginal: " z " }))
      .toBe("2026-12-23T12:30:40Z");
  });

  it("uses CreateDate if the original date is invalid", () => {
    expect(normalizeExifTimestamp({
      DateTimeOriginal: "2026:02:30 12:30:40",
      CreateDate: "2026:12:23 08:05:00",
      OffsetTimeDigitized: "-0530",
    })).toBe("2026-12-23T08:05:00-05:30");
  });

  it.each([
    { DateTimeOriginal: 20261223 },
    { DateTimeOriginal: "not an EXIF date" },
    { DateTimeOriginal: "2026:13:23 12:30:40" },
    { DateTimeOriginal: "2026:12:23 12:30:40", OffsetTimeOriginal: 7 },
    { DateTimeOriginal: "2026:12:23 12:30:40", OffsetTimeOriginal: "+2500" },
    { DateTimeOriginal: "2026:12:23 12:30:40", OffsetTimeOriginal: "UTC+7" },
  ])("returns null for invalid date or offset data: $DateTimeOriginal", (tags) => {
    expect(normalizeExifTimestamp(tags)).toBeNull();
  });
});

describe("readPhotoTakenAt", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    mocks.exposeNamed = true;
    mocks.exposeDefault = false;
    mocks.parse.mockResolvedValue({ DateTimeOriginal: "2026:12:23 12:30:40" });
  });

  it("reads EXIF from the original File and requests only supported tags", async () => {
    const file = makeFile();
    const result = await readPhotoTakenAt(file);

    expect(result).toEqual({ status: "read", takenAt: "2026-12-23T12:30:40", sourceTag: "DateTimeOriginal" });
    expect(mocks.parse).toHaveBeenCalledWith(expect.any(Uint8Array), {
      pick: ["DateTimeOriginal", "CreateDate", "OffsetTimeOriginal", "OffsetTimeDigitized"],
      reviveValues: false,
      silentErrors: false,
    });
  });

  it("uses a byte array when FileReader is unavailable and reports missing metadata", async () => {
    mocks.parse.mockResolvedValue(undefined);

    await expect(readPhotoTakenAt(makeFile())).resolves.toEqual({ status: "missing-date", takenAt: null });
    expect(mocks.parse.mock.calls[0]?.[0]).toBeInstanceOf(Uint8Array);
  });

  it("uses the File input when FileReader exists", async () => {
    vi.stubGlobal("FileReader", class FileReaderStub {});
    const file = makeFile();

    await readPhotoTakenAt(file);
    expect(mocks.parse.mock.calls[0]?.[0]).toBe(file);
  });

  it("logs invalid and missing dates in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mocks.parse.mockResolvedValue({ DateTimeOriginal: "bad", CreateDate: null });

    await expect(readPhotoTakenAt(makeFile())).resolves.toEqual({ status: "invalid-date", takenAt: null, sourceTag: "DateTimeOriginal" });
    expect(warn).toHaveBeenCalledWith("[report-photo-exif] Waktu EXIF tidak terbaca.", expect.objectContaining({ status: "invalid-date", sourceTag: "DateTimeOriginal", mimeType: "image/jpeg" }));

    mocks.parse.mockResolvedValue({});
    await readPhotoTakenAt(makeFile());
    expect(warn).toHaveBeenLastCalledWith("[report-photo-exif] Waktu EXIF tidak terbaca.", expect.objectContaining({ status: "missing-date" }));
  });

  it("uses the default parser export when the named export is absent", async () => {
    mocks.exposeNamed = false;
    mocks.exposeDefault = true;

    await expect(readPhotoTakenAt(makeFile())).resolves.toMatchObject({ status: "read", takenAt: "2026-12-23T12:30:40" });
    expect(mocks.parse).toHaveBeenCalledOnce();
  });

  it("returns a parse error when no parser export exists", async () => {
    mocks.exposeNamed = false;

    await expect(readPhotoTakenAt(makeFile())).resolves.toEqual({
      status: "parse-error", takenAt: null, errorName: "Error", errorMessage: "EXIF parser export is unavailable.",
    });
  });

  it("uses an unknown MIME label for files without a declared type", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mocks.parse.mockResolvedValue(undefined);

    await readPhotoTakenAt(makeFile("site.jpg", ""));
    expect(warn).toHaveBeenCalledWith("[report-photo-exif] Waktu EXIF tidak terbaca.", expect.objectContaining({ mimeType: "unknown" }));
  });

  it("returns parse-error when EXIF parsing throws an Error", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mocks.parse.mockRejectedValue(new Error("parser failed"));

    await expect(readPhotoTakenAt(makeFile())).resolves.toEqual({
      status: "parse-error", takenAt: null, errorName: "Error", errorMessage: "parser failed",
    });
    expect(warn).toHaveBeenCalledWith("[report-photo-exif] Waktu EXIF tidak terbaca.", expect.objectContaining({
      status: "parse-error", errorName: "Error", errorMessage: "parser failed",
    }));
  });

  it("normalizes non-Error parser failures", async () => {
    mocks.parse.mockRejectedValue("failure");

    await expect(readPhotoTakenAt(makeFile())).resolves.toEqual({
      status: "parse-error", takenAt: null, errorName: "UnknownError", errorMessage: "Unknown parser error.",
    });
  });
});
