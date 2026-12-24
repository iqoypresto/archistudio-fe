// @vitest-environment jsdom
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { useFieldsEntryReadiness } from "../use-fields-entry-readiness";
import { QUERY_KEYS, SUPERVISOR_HOME_REPORT_QUERY } from "@/core/api/query-keys";
describe("Fields entry cache readiness subscription", () => {
  it("updates as Site Manager bootstrap data arrives", () => {
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const hook = renderHook(() => useFieldsEntryReadiness("SITE_MANAGER"), { wrapper });
    expect(hook.result.current).toBe(false);
    act(() => { client.setQueryData(QUERY_KEYS.fieldBootstrap.all, {}); });
    expect(hook.result.current).toBe(true);
    hook.unmount(); client.clear();
  });
  it("waits for both supervisor home and history data", () => {
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const hook = renderHook(() => useFieldsEntryReadiness("SUPERVISOR"), { wrapper });
    act(() => { client.setQueryData(QUERY_KEYS.supervisorHome.all, {}); });
    expect(hook.result.current).toBe(false);
    act(() => { client.setQueryData(QUERY_KEYS.reports.fieldHistoryList(SUPERVISOR_HOME_REPORT_QUERY), {}); });
    expect(hook.result.current).toBe(true);
    hook.unmount(); client.clear();
  });
  it("uses a pending snapshot during server rendering", () => {
    const client = new QueryClient();
    function View() { return <output>{String(useFieldsEntryReadiness("SUPERVISOR"))}</output>; }
    expect(renderToStaticMarkup(<QueryClientProvider client={client}><View /></QueryClientProvider>)).toContain("false");
    client.clear();
  });
});
