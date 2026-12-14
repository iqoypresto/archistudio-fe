import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ApiError } from "@/core/api/api-error";
import { isSessionCheckFailure } from "../session-check";

describe("Global session-check error handling", () => {
  it("allows unauthenticated and inactive accounts to resolve toward Login", () => {
    for (const error of [new ApiError("AUTHENTICATION_REQUIRED", "Masuk kembali", 401), new ApiError("ACCOUNT_INACTIVE", "Nonaktif", 403)]) {
      assert.equal(isSessionCheckFailure(error), false);
    }
  });
  it("does not treat transport/server failures as proof that the user is logged out", () => {
    for (const error of [new TypeError("Failed to fetch"), new ApiError("NETWORK_ERROR", "Offline", 0), new ApiError("TIMEOUT", "Terlalu lama", 408), new ApiError("UNAVAILABLE", "Gangguan", 503)]) {
      assert.equal(isSessionCheckFailure(error), true);
    }
  });
  it("does not silently turn an unexpected access denial into an unauthenticated redirect", () => {
    assert.equal(isSessionCheckFailure(new ApiError("FORBIDDEN", "Ditolak", 403)), true);
  });
});
