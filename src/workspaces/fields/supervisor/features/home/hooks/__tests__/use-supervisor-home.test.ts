import { describe, expect, it, vi } from "vitest";
import { QUERY_KEYS } from "@/core/api/query-keys";

const state = vi.hoisted(() => ({ useQuery: vi.fn(), get: vi.fn() }));
vi.mock("@tanstack/react-query", () => ({ useQuery: state.useQuery }));
vi.mock("../../api/supervisor-home.api", () => ({ supervisorHomeApi: { get: state.get } }));

import { useSupervisorHomeQuery } from "../use-supervisor-home";

describe("useSupervisorHomeQuery", () => {
  it("uses the home query key and forwards query cancellation to the API", async () => {
    const queryResult = { data: { generatedAt: "now" } };
    const controller = new AbortController();
    state.useQuery.mockImplementation((options) => {
      expect(options.queryKey).toEqual(QUERY_KEYS.supervisorHome.all);
      return options.queryFn({ signal: controller.signal });
    });
    state.get.mockResolvedValue(queryResult);

    await expect(useSupervisorHomeQuery()).resolves.toBe(queryResult);
    expect(state.get).toHaveBeenCalledWith(controller.signal);
  });
});
