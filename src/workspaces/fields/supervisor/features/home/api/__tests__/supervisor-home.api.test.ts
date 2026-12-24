import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupervisorHomeData } from "../supervisor-home.api";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: http }));

import { supervisorHomeApi } from "../supervisor-home.api";

const data: SupervisorHomeData = {
  generatedAt: "2026-12-23T08:00:00.000Z",
  reportTasks: [],
  assignmentSummary: { onTime: 4, late: 1, missing: 2 },
};

describe("supervisorHomeApi", () => {
  beforeEach(() => http.get.mockReset().mockResolvedValue({ data: { success: true, data } }));

  it("fetches the Supervisor home summary and unwraps the API envelope", async () => {
    const signal = new AbortController().signal;

    await expect(supervisorHomeApi.get(signal)).resolves.toEqual(data);
    expect(http.get).toHaveBeenCalledWith("/fields/supervisor/home", { signal });
  });

  it("allows the request to run without an abort signal", async () => {
    await expect(supervisorHomeApi.get()).resolves.toEqual(data);
    expect(http.get).toHaveBeenCalledWith("/fields/supervisor/home", { signal: undefined });
  });
});
