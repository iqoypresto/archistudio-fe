// @vitest-environment jsdom
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ManagerContextInput } from "../../api/manager-session.api";
import { useManagerFormContext } from "../use-manager-form-context";
const context = vi.hoisted(() => vi.fn());
vi.mock("../../api/manager-session.api", () => ({ managerSessionApi: { context } }));
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } });
  return { client, wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}
describe("Manager report form context", () => {
  it.each<ManagerContextInput>([
    { type: "WEEKLY", areaId: "", weekStart: "2026-12-21" },
    { type: "WEEKLY", areaId: "a" },
    { type: "URGENT", areaId: "a" },
  ])("waits for a complete report scope %j", (input) => {
    const { client, wrapper } = setup();
    const hook = renderHook(() => useManagerFormContext(input), { wrapper });
    expect(hook.result.current.fetchStatus).toBe("idle");
    expect(context).not.toHaveBeenCalled();
    hook.unmount(); client.clear();
  });
  it.each<ManagerContextInput>([
    { type: "WEEKLY", areaId: "a", weekStart: "2026-12-21" },
    { type: "URGENT", areaId: "a", eventDate: "2026-12-23" },
  ])("fetches a complete scope with cancellation %j", async (input) => {
    const data = { canCreate: true, blockedReason: null };
    context.mockResolvedValueOnce(data);
    const { client, wrapper } = setup();
    const hook = renderHook(() => useManagerFormContext(input), { wrapper });
    await waitFor(() => expect(hook.result.current.isSuccess).toBe(true));
    expect(hook.result.current.data).toBe(data);
    expect(context).toHaveBeenCalledWith(input, expect.any(AbortSignal));
    hook.unmount(); client.clear();
  });
});
