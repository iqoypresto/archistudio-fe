import { AxiosError } from "axios";
import type { AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { decodeBinaryApiError } from "../binary-error";

function binaryError(data: unknown, contentType = "application/json") {
  const error = new AxiosError("Binary request failed");
  error.response = { data, headers: { "content-type": contentType }, status: 403, statusText: "Forbidden", config: {} } as AxiosResponse;
  return error;
}

describe("decodeBinaryApiError", () => {
  it("replaces a small JSON Blob with its parsed structured value", async () => {
    const envelope = { success: false, error: { code: "AREA_SCOPE_FORBIDDEN", message: "Tidak diizinkan" } };
    const error = binaryError(new Blob([JSON.stringify(envelope)], { type: "application/json" }));

    await decodeBinaryApiError(error);

    expect(error.response?.data).toEqual(envelope);
  });

  it("accepts JSON media types with parameters and mixed casing", async () => {
    const envelope = { error: { code: "NOT_FOUND" } };
    const error = binaryError(new Blob([JSON.stringify(envelope)], { type: "Application/Problem+Json; charset=utf-8" }), "Application/Problem+Json; charset=utf-8");

    await decodeBinaryApiError(error);

    expect(error.response?.data).toEqual(envelope);
  });

  it.each([
    ["missing response", undefined, "application/json"],
    ["non-Blob response", { error: "denied" }, "application/json"],
    ["non-JSON response", new Blob(["not json"], { type: "text/plain" }), "text/plain"],
    ["malformed JSON Blob", new Blob(["{"], { type: "application/json" }), "application/json"],
    ["oversized JSON Blob", new Blob(["x".repeat(65_537)], { type: "application/json" }), "application/json"],
  ] as const)("leaves %s data untouched", async (_label, data, contentType) => {
    const error = data === undefined && _label === "missing response"
      ? new AxiosError("No response")
      : binaryError(data, contentType);
    const original = error.response?.data;

    await decodeBinaryApiError(error);

    expect(error.response?.data).toBe(original);
  });
});
