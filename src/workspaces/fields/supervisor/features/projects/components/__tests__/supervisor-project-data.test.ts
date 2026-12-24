// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { areaApi } from "../../api/area.api";
import { commsApi } from "../../api/comms.api";
import { drawingApi } from "../../api/drawing.api";
import { projectApi } from "../../api/project.api";
import { useProjectAreasQuery } from "../../hooks/area.hooks";
import { useProjectCommsQuery } from "../../hooks/comms.hooks";
import { useProjectDrawingsQuery } from "../../hooks/drawing.hooks";
import { useProjectDetailQuery, useProjectsQuery } from "../../hooks/project.hooks";
const state = vi.hoisted(() => ({ get: vi.fn(), query: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: { get: state.get } }));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: unknown) => { state.query(options); return options; }, keepPreviousData: (value: unknown) => value }));
interface QueryOptions { enabled?: boolean; queryFn: (context: { signal: AbortSignal }) => Promise<unknown>; placeholderData?: unknown }
function options() { return state.query.mock.lastCall![0] as QueryOptions; }
const signal = new AbortController().signal;
describe("Supervisor project API contracts", () => {
  it("routes areas and communications through the selected surface", async () => {
    const data = [{ id: "a" }]; state.get.mockResolvedValue({ data: { data } });
    await expect(areaApi.getAreasByProject("p")).resolves.toBe(data);
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p/areas");
    await areaApi.getAreasByProject("p", "fields/supervisor");
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/areas");
    await commsApi.getEntries("p");
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p/comms", { params: undefined, signal: undefined });
    await commsApi.getEntries("p", { search: "note" }, "fields/supervisor", signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/comms", { params: { search: "note" }, signal });
  });
  it("serializes archived drawing flags and preserves list response envelopes", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    await drawingApi.getDrawings("p");
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p/drawings", { params: { includeArchived: undefined } });
    await drawingApi.getDrawings("p", { includeArchived: true }, "fields/supervisor");
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/drawings", { params: { includeArchived: "true" } });
    await projectApi.getProjects();
    expect(state.get).toHaveBeenLastCalledWith("/office/projects", { params: undefined, signal: undefined });
    await projectApi.getProjects({ page: 2 }, "fields/supervisor", signal);
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects", { params: { page: 2 }, signal });
    await projectApi.getProjectById("p");
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p");
    await projectApi.getProjectById("p", "fields/supervisor");
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p");
  });
});
describe("Supervisor project query contracts", () => {
  it("requires a project identity and scopes areas/detail requests", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    renderHook(() => useProjectAreasQuery("")); expect(options().enabled).toBe(false);
    renderHook(() => useProjectAreasQuery("p")); await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p/areas");
    renderHook(() => useProjectAreasQuery("p", "fields/supervisor")); await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/areas");
    renderHook(() => useProjectDetailQuery("")); expect(options().enabled).toBe(false);
    renderHook(() => useProjectDetailQuery("p")); await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/office/projects/p");
  });
  it("supports explicit query disabling and list placeholders", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    renderHook(() => useProjectsQuery({})); expect(options().enabled).toBe(true); expect(options().placeholderData).toBeUndefined();
    renderHook(() => useProjectsQuery({ page: 2 }, { enabled: false, keepPreviousData: true }));
    expect(options().enabled).toBe(false); expect(options().placeholderData).toBeTypeOf("function");
    renderHook(() => useProjectsQuery({ page: 2 }, { surface: "fields/supervisor", keepPreviousData: true }));
    await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects", { params: { page: 2 }, signal });
  });
  it("passes drawing and communication filters and gates disabled scopes", async () => {
    state.get.mockResolvedValue({ data: { data: [] } });
    renderHook(() => useProjectDrawingsQuery("")); expect(options().enabled).toBe(false);
    renderHook(() => useProjectDrawingsQuery("p", undefined, { enabled: false })); expect(options().enabled).toBe(false);
    renderHook(() => useProjectDrawingsQuery("p", { search: "plan" }, undefined, "fields/supervisor"));
    expect(options().placeholderData).toBeTypeOf("function"); await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/drawings", { params: { search: "plan", includeArchived: undefined } });
    renderHook(() => useProjectCommsQuery("")); expect(options().enabled).toBe(false);
    renderHook(() => useProjectCommsQuery("p", undefined, { enabled: false })); expect(options().enabled).toBe(false);
    renderHook(() => useProjectCommsQuery("p", { attachmentsOnly: true }, undefined, "fields/supervisor"));
    expect(options().placeholderData).toBeTypeOf("function"); await options().queryFn({ signal });
    expect(state.get).toHaveBeenLastCalledWith("/fields/supervisor/projects/p/comms", { params: { attachmentsOnly: true }, signal });
  });
});

