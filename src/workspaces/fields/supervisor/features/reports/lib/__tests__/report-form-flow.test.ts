import { describe, expect, it } from "vitest";
import { flow, isReadyLocally, STEP_IDS } from "../report-form-flow";

describe("report form flow", () => {
  it("declares the three ordered report steps", () => {
    expect(STEP_IDS).toEqual(["details", "photos", "confirmation"]);
    expect(flow).toBeDefined();
  });

  it("requires between one and fifteen ready local or uploaded photos", () => {
    expect(isReadyLocally([])).toBe(false);
    expect(isReadyLocally([{ status: "local" }])).toBe(true);
    expect(isReadyLocally([{ status: "uploaded" }])).toBe(true);
    expect(isReadyLocally([{ status: "local" }, { status: "uploading" }])).toBe(false);
    expect(isReadyLocally(Array.from({ length: 15 }, () => ({ status: "uploaded" })))).toBe(true);
    expect(isReadyLocally(Array.from({ length: 16 }, () => ({ status: "local" })))).toBe(false);
  });
});
