import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ApiError } from "@/core/api/api-error";
import { managerContextFailure, retryManagerContext } from "../lib/manager-context-status";

describe("SM report context failures", () => {
  it("retries a temporary network/server failure once without claiming access was denied", () => {
    for (const status of [0, 500, 503, 408, 429]) {
      const error = new ApiError("TEMPORARY_ERROR", "Gangguan sementara", status);
      assert.equal(retryManagerContext(0, error), true);
      assert.equal(retryManagerContext(1, error), false);
    }
    assert.doesNotMatch(managerContextFailure(new ApiError("NETWORK_ERROR", "offline", 0)).message, /tidak.*izin/);
  });
  it("does not retry denied access or invalid periods and gives a useful reason", () => {
    const denied = new ApiError("AREA_SCOPE_FORBIDDEN", "Forbidden", 403);
    assert.match(managerContextFailure(denied).message, /penugasan.*area dan periode/);
    assert.equal(retryManagerContext(0, denied), false);
    const invalid = new ApiError("INVALID_WEEK_START", "Invalid", 422);
    assert.match(managerContextFailure(invalid).message, /Periode laporan tidak valid/);
    assert.equal(retryManagerContext(0, invalid), false);
  });
  it("preserves a specific backend explanation for other business validation errors", () => {
    const error = new ApiError("BUSINESS_RULE", "Penugasan sudah berakhir.", 422);
    assert.equal(managerContextFailure(error).message, error.message);
    assert.equal(managerContextFailure(error).retryable, false);
  });
});
