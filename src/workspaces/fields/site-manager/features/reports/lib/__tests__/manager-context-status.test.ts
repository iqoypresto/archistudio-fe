import { describe, expect, it } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { managerContextFailure } from "../manager-context-status";

describe("managerContextFailure", () => {
  it("maps urgent date and scope errors to user-friendly Indonesian messages", () => {
    expect(managerContextFailure(new ApiError("REPORT_DATE_IN_FUTURE", "raw", 422)).message)
      .toBe("Tanggal kejadian tidak boleh melewati hari ini.");
    expect(managerContextFailure(new ApiError("REPORT_DATE_OUTSIDE_PROJECT", "raw", 422)).message)
      .toBe("Tanggal kejadian harus berada di dalam periode proyek.");
    expect(managerContextFailure(new ApiError("ASSIGNMENT_ENDED", "raw", 403)).message)
      .toBe("Tanggal kejadian berada di luar masa penugasan Anda pada area ini.");
    expect(managerContextFailure(new ApiError("AREA_SCOPE_FORBIDDEN", "raw", 403)).message)
      .toBe("Anda tidak memiliki akses pada area ini.");
  });
});
