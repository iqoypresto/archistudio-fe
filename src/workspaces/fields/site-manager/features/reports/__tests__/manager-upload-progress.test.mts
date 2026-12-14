import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { managerUploadProgress } from "../lib/manager-upload-progress";
import type { ManagerPhoto } from "../schemas/manager-report.schema";
const photo = (size: number, progress: number): ManagerPhoto => ({ id: String(size), name: "bukti.jpg", caption: "", progress,
  file: new File([new Uint8Array(size)], "bukti.jpg", { type: "image/jpeg" }) });
describe("SM upload progress", () => {
  it("weights concurrent photos by bytes rather than averaging percentages", () => {
    const result = managerUploadProgress([photo(100, 50), photo(900, 0)]);
    assert.equal(result.percentage, 5); assert.equal(result.uploadedBytes, 50); assert.equal(result.totalBytes, 1000);
    assert.equal(result.ready, 0);
  });
  it("waits for server confirmation rather than declaring success at 100%", () => {
    const result = managerUploadProgress([{ ...photo(100, 100), storedFileId: "ready" }]);
    assert.equal(result.percentage, 99); assert.equal(result.ready, 1); assert.equal(result.uploadedBytes, 100);
  });
  it("counts restored ready files without pretending their unknown byte size is available", () => {
    const result = managerUploadProgress([{ id: "restored", name: "old.jpg", caption: "", progress: 100, storedFileId: "ready" }]);
    assert.equal(result.ready, 1); assert.equal(result.percentage, 99); assert.equal(result.totalBytes, 0);
  });
  it("handles no files, negative progress, and bytes sent before READY", () => {
    assert.equal(managerUploadProgress([]).percentage, 0);
    assert.equal(managerUploadProgress([photo(100, -10)]).percentage, 0);
    const result = managerUploadProgress([photo(100, 100)]);
    assert.equal(result.percentage, 99); assert.equal(result.ready, 0);
  });
});
