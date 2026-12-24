import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { ApiError } from "../api-error";
function failure(data: unknown, message = "Request failed") {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError(message, "ERR_BAD_REQUEST", config, undefined, { status: 422, statusText: "Invalid", headers: {}, config, data });
}
describe("API error conversion", () => {
  it("preserves known errors and structured validation fields", () => {
    const known = new ApiError("INVALID", "Invalid", 422);
    expect(ApiError.fromAxiosError(known)).toBe(known);
    const fields = [{ field: "name", message: "Required" }];
    const error = ApiError.fromAxiosError(failure({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid", fields } }));
    expect(error).toMatchObject({ name: "ApiError", code: "VALIDATION_ERROR", message: "Invalid", statusCode: 422, fields });
  });
  it.each([null, "text", {}, { success: true }, { success: false, error: null }, { success: false, error: "bad" }, { success: false, error: { code: 2, message: "bad" } }, { success: false, error: { code: "BAD", message: 2 } }])("rejects malformed envelopes %j", (data) => {
    expect(ApiError.fromAxiosError(failure(data))).toMatchObject({ code: "UNKNOWN_ERROR", message: "Request failed", statusCode: 422 });
  });
  it("provides network and generic fallback messages", () => {
    expect(ApiError.fromAxiosError(new AxiosError("offline"))).toMatchObject({ code: "NETWORK_ERROR", statusCode: 0 });
    expect(ApiError.fromAxiosError(failure({}, ""))).toMatchObject({ message: "Terjadi kesalahan saat menghubungi server.", statusCode: 422 });
    expect(ApiError.fromAxiosError("unknown")).toMatchObject({ code: "UNKNOWN_ERROR", statusCode: 500, message: "Terjadi kesalahan saat menghubungi server." });
  });
});
