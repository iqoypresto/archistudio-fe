// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ imageCompression: vi.fn() }));

vi.mock("browser-image-compression", () => ({ default: mocks.imageCompression }));

import { MAX_UPLOAD_IMAGE_BYTES, REPORT_IMAGE_OPTIONS, compressReportImage } from "../prepare-report-image";

const makeFile = (size = 12, name = "photo.jpg") => new File([new Uint8Array(size)], name, { type: "image/jpeg" });

describe("compressReportImage", () => {
  beforeEach(() => {
    mocks.imageCompression.mockImplementation(async (file: File) => file);
  });

  it("compresses with the bundled worker and composes an optional caller signal", async () => {
    const file = makeFile();
    const controller = new AbortController();

    await expect(compressReportImage(file, "image/webp", controller.signal)).resolves.toBe(file);
    const [passedFile, options] = mocks.imageCompression.mock.calls[0] as [File, Record<string, unknown>];
    expect(passedFile).toBe(file);
    expect(options).toMatchObject({ ...REPORT_IMAGE_OPTIONS, libURL: `${window.location.origin}/vendor/browser-image-compression.js`, fileType: "image/webp" });
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("throws before starting compression when the caller signal was already aborted", async () => {
    const controller = new AbortController();
    const reason = new Error("cancelled before start");
    controller.abort(reason);

    await expect(compressReportImage(makeFile(), "image/jpeg", controller.signal)).rejects.toBe(reason);
    expect(mocks.imageCompression).not.toHaveBeenCalled();
  });

  it("returns a valid output at the maximum allowed byte size", async () => {
    const output = makeFile(MAX_UPLOAD_IMAGE_BYTES, "large.jpg");
    mocks.imageCompression.mockResolvedValue(output);

    await expect(compressReportImage(makeFile(), "image/jpeg")).resolves.toBe(output);
  });

  it.each([0, MAX_UPLOAD_IMAGE_BYTES + 1])("rejects an output with invalid size %i", async (size) => {
    mocks.imageCompression.mockResolvedValue(makeFile(size));

    await expect(compressReportImage(makeFile(), "image/jpeg")).rejects.toThrow("Ukuran hasil foto belum memenuhi batas unggah 5 MiB.");
  });

  it("uses the caller abort reason when compression fails after cancellation", async () => {
    const controller = new AbortController();
    const reason = new DOMException("cancelled", "AbortError");
    mocks.imageCompression.mockImplementation(async () => {
      controller.abort(reason);
      throw new Error("worker stopped");
    });

    await expect(compressReportImage(makeFile(), "image/jpeg", controller.signal)).rejects.toBe(reason);
  });

  it("reports a deadline timeout when the worker exceeds its time limit", async () => {
    const timeout = new AbortController();
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(timeout.signal);
    mocks.imageCompression.mockImplementation(async () => {
      timeout.abort();
      throw new Error("worker timeout");
    });

    await expect(compressReportImage(makeFile(), "image/jpeg")).rejects.toThrow("Persiapan foto terlalu lama. Pilih foto lebih kecil dan coba lagi.");
  });

  it("wraps other worker failures with a useful message and cause", async () => {
    const cause = new Error("unsupported image");
    mocks.imageCompression.mockRejectedValue(cause);

    await expect(compressReportImage(makeFile(), "image/jpeg")).rejects.toMatchObject({
      message: "Foto tidak dapat diproses. Pilih foto JPG atau PNG yang valid.",
      cause,
    });
  });

  it("throws if the caller aborts after compression resolves", async () => {
    const controller = new AbortController();
    const reason = new Error("cancelled after compression");
    mocks.imageCompression.mockImplementation(async (file: File) => {
      controller.abort(reason);
      return file;
    });

    await expect(compressReportImage(makeFile(), "image/jpeg", controller.signal)).rejects.toBe(reason);
  });
});
