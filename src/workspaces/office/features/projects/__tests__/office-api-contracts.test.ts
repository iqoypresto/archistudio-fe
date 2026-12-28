import { describe, expect, it, vi } from "vitest";
import { areaApi } from "../api/area.api";
import { projectApi } from "../api/project.api";
import { reportApi } from "../../daily-reports/api/report.api";
import { officeSiteManagerReportApi } from "../../site-manager-reports/api/site-manager-report.api";
import { ownerMaintenanceApi } from "../../dashboard/api/owner-maintenance.api";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn() }));
vi.mock("@/core/api/http-client", () => ({ api: http }));

describe("Office API request contracts", () => {
  it("reads report collections and unwraps report detail", async () => {
    const page = { data: [], meta: { page: 1 } };
    const signal = new AbortController().signal;
    http.get.mockResolvedValueOnce({ data: page });
    await expect(reportApi.listReports()).resolves.toBe(page);
    expect(http.get).toHaveBeenLastCalledWith("/office/reports", { params: undefined, signal: undefined });
    http.get.mockResolvedValueOnce({ data: page });
    await reportApi.listReports({ page: 3 }, "fields/site-manager", signal);
    expect(http.get).toHaveBeenLastCalledWith("/fields/site-manager/reports", { params: { page: 3 }, signal });
    http.get.mockResolvedValue({ data: { data: { id: "r" } } });
    await expect(reportApi.getReportById("r")).resolves.toEqual({ id: "r" });
    expect(http.get).toHaveBeenLastCalledWith("/office/reports/r");
    await reportApi.getReportById("r", "fields/site-manager");
    expect(http.get).toHaveBeenLastCalledWith("/fields/site-manager/reports/r");
  });

  it("applies default and explicit SM filters, and encodes detail IDs", async () => {
    http.get.mockResolvedValue({ data: { data: [] } });
    await officeSiteManagerReportApi.list();
    expect(http.get).toHaveBeenLastCalledWith("/office/site-manager/reports", { params: { page: 1, pageSize: 20 }, signal: undefined });
    const signal = new AbortController().signal;
    const filters = { projectId: "p", type: "URGENT" as const, dateFrom: "2026-01-01", dateTo: "2026-02-01", page: 3, pageSize: 10 };
    await officeSiteManagerReportApi.list(filters, signal);
    expect(http.get).toHaveBeenLastCalledWith("/office/site-manager/reports", { params: filters, signal });
    await officeSiteManagerReportApi.getById("a/b", signal);
    expect(http.get).toHaveBeenLastCalledWith("/office/site-manager/reports/a%2Fb", { signal });
  });

  it("forwards project create, update, list, detail, and storage requests", async () => {
    const result = { id: "p" };
    for (const mock of Object.values(http)) mock.mockResolvedValue({ data: { data: result } });
    const payload = { code: "P", name: "Tower", location: "Jakarta", clientName: "Client", startDate: "2026-01-01", timezone: "Asia/Jakarta", routineHolidays: [0] };
    await expect(projectApi.createProject(payload)).resolves.toBe(result);
    expect(http.post).toHaveBeenLastCalledWith("/office/projects", payload);
    await expect(projectApi.updateProject("p", { name: "New" })).resolves.toBe(result);
    expect(http.patch).toHaveBeenLastCalledWith("/office/projects/p", { name: "New" });
    await projectApi.getProjectById("p");
    expect(http.get).toHaveBeenLastCalledWith("/office/projects/p");
    await projectApi.getProjectById("p", "fields/site-manager");
    expect(http.get).toHaveBeenLastCalledWith("/fields/site-manager/projects/p");
    await projectApi.getProjects();
    expect(http.get).toHaveBeenLastCalledWith("/office/projects", { params: undefined, signal: undefined });
    const signal = new AbortController().signal;
    await projectApi.getProjects({ page: 2 }, "fields/site-manager", signal);
    expect(http.get).toHaveBeenLastCalledWith("/fields/site-manager/projects", { params: { page: 2 }, signal });
    await expect(projectApi.getStorageStatus("a/b", signal)).resolves.toBe(result);
    expect(http.get).toHaveBeenLastCalledWith("/office/projects/a%2Fb/storage-status", { signal });
    await expect(projectApi.ensureStorage("a/b", signal)).resolves.toBe(result);
    expect(http.post).toHaveBeenLastCalledWith("/office/projects/a%2Fb/storage-ensure", undefined, { signal });
  });

  it("routes area changes and assignment history, preserving response data", async () => {
    const result = { id: "a" };
    for (const mock of Object.values(http)) mock.mockResolvedValue({ data: { data: result } });
    await expect(areaApi.getAreasByProject("p")).resolves.toBe(result);
    expect(http.get).toHaveBeenLastCalledWith("/office/projects/p/areas");
    await areaApi.getAreasByProject("p", "fields/site-manager");
    expect(http.get).toHaveBeenLastCalledWith("/fields/site-manager/projects/p/areas");
    const payload = { code: "A", name: "Lobby", initialSiteManagerId: "m", initialSupervisorId: "s", startDate: "2026-01-01" };
    await expect(areaApi.createArea("p", payload)).resolves.toBe(result);
    expect(http.post).toHaveBeenLastCalledWith("/office/projects/p/areas", payload);
    await expect(areaApi.updateArea("a", { name: "Roof" })).resolves.toBe(result);
    expect(http.patch).toHaveBeenLastCalledWith("/office/areas/a", { name: "Roof" });
    const supervisor = { supervisorId: "s", effectiveStartDate: "2026-02-01" };
    await expect(areaApi.assignSupervisor("a", supervisor)).resolves.toBe(result);
    expect(http.post).toHaveBeenLastCalledWith("/office/areas/a/assignments", supervisor);
    const manager = { siteManagerId: "m", effectiveStartDate: "2026-02-01" };
    await expect(areaApi.assignSiteManager("a", manager)).resolves.toBe(result);
    expect(http.post).toHaveBeenLastCalledWith("/office/areas/a/site-manager-assignments", manager);
    await expect(areaApi.getAssignmentHistory("a")).resolves.toBe(result);
    expect(http.get).toHaveBeenLastCalledWith("/office/areas/a/assignments");
  });

  it("bounds owner cleanup with cancellation and propagates failure", async () => {
    const signal = new AbortController().signal;
    await ownerMaintenanceApi.cleanup(signal);
    expect(http.post).toHaveBeenLastCalledWith("/uploads/maintenance/cleanup", undefined, { signal, timeout: 10000 });
    const error = new Error("Forbidden");
    http.post.mockRejectedValueOnce(error);
    await expect(ownerMaintenanceApi.cleanup(signal)).rejects.toBe(error);
  });
});
