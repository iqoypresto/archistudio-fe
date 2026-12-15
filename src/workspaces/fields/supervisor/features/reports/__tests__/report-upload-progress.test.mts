import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reportUploadProgress } from "../lib/report-upload-progress";
import type { PhotoQueueItem } from "../types/photo-queue.types";
const photo = (size: number, status: PhotoQueueItem["status"], progress: number): PhotoQueueItem => ({ id: String(size), fileName: "test.jpg",
  contentType: "image/jpeg", file: new Blob([new Uint8Array(size)]), previewUrl: "", caption: "", storedFileId: null, uploadSessionId: null,
  takenAt: null, errorMessage: null, status, progress });
describe("SPV report upload information", () => {
  it("does not confuse local compression progress with bytes uploaded", () => {
    const result = reportUploadProgress([photo(100, "local", 100)]);
    assert.equal(result.percentage, 0); assert.equal(result.sentBytes, 0); assert.equal(result.ready, 0);
  });
  it("weights actual concurrent uploads by file size", () => {
    const result = reportUploadProgress([photo(100, "uploading", 50), photo(900, "uploading", 0)]);
    assert.equal(result.percentage, 5); assert.equal(result.sentBytes, 50); assert.equal(result.totalBytes, 1000);
  });
  it("never declares 100 percent or READY before the server receipt", () => {
    const result = reportUploadProgress([photo(100, "uploading", 100)]);
    assert.equal(result.percentage, 99); assert.equal(result.ready, 0);
    const ready = reportUploadProgress([{ ...photo(100, "uploaded", 100), storedFileId: "receipt" }]);
    assert.equal(ready.percentage, 99); assert.equal(ready.ready, 1); assert.equal(ready.sentBytes, 100);
  });
  it("counts recovered READY photos without inventing their unavailable byte size", () => {
    const result = reportUploadProgress([{ ...photo(1, "uploaded", 100), file: null, storedFileId: "ready" }]);
    assert.equal(result.allSizesKnown, false); assert.equal(result.totalBytes, 0); assert.equal(result.ready, 1);
  });
  it("uses equal photo weights when a recovered file size is unknown instead of mixing byte and photo units", () => {
    const result = reportUploadProgress([{ ...photo(1, "uploaded", 100), file: null, storedFileId: "ready" }, photo(900, "local", 100)]);
    assert.equal(result.percentage, 50); assert.equal(result.ready, 1); assert.equal(result.allSizesKnown, false);
  });
  it("keeps failed or empty queues at zero", () => {
    assert.equal(reportUploadProgress([]).percentage, 0);
    assert.equal(reportUploadProgress([photo(100, "failed", 99)]).percentage, 0);
  });
});
