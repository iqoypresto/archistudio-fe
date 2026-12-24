import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateSiteManagerReportPayload, ManagerObligations, SiteManagerReportListItem } from "@/workspaces/fields/site-manager/features/reports/types/site-manager-report.types";
import { siteManagerReportApi } from "../site-manager-report.api";

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock("@/core/api/http-client", () => ({ api: { get: mocks.get, post: mocks.post } }));

const obligationData = {
  items: [],
  summary: { currentWeekMissing: 1, overdueMissing: 0, totalMissing: 1 },
  projects: [{ id: "project-1", code: "P-1", name: "Project One" }],
  meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false },
} satisfies ManagerObligations;
const report = {
  id: "report-1", type: "WEEKLY", routineWeekStart: "2026-12-21", routineWeekEnd: "2026-12-27", periodLabel: "21–27 Des 2026",
  submittedAtLabel: "23 Des 2026", typeLabel: "Rutin", statusLabel: "Tepat waktu", statusTone: "on-time", bodyBlocks: [], submittedAt: "2026-12-23T00:00:00.000Z",
  area: { id: "area-1", code: "A-1", name: "Area One", project: { id: "project-1", code: "P-1", name: "Project One" } },
} satisfies SiteManagerReportListItem;
const pagination = { page: 2, pageSize: 10, totalItems: 11, totalPages: 2, hasNextPage: false, hasPreviousPage: true };
const payload: CreateSiteManagerReportPayload = {
  sessionId: "upload-session-1", reportId: "report-1", areaId: "area-1", eventDate: "2026-12-23", weekStart: "2026-12-21",
  bodyBlocks: [{ type: "paragraph", text: "Pekerjaan berjalan sesuai rencana." }], photos: [{ storedFileId: "file-1", caption: "Pekerjaan area", position: 0 }],
};

describe("siteManagerReportApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requests obligations with filters and abort signal, then unwraps the API envelope", async () => {
    const signal = new AbortController().signal;
    mocks.get.mockResolvedValue({ data: { success: true, message: "ok", data: obligationData } });

    await expect(siteManagerReportApi.obligations(signal, { projectId: "project-1", page: 2 })).resolves.toBe(obligationData);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/reports/obligations", { signal, params: { projectId: "project-1", page: 2 } });
  });

  it("uses default list pagination and the Site Manager surface path", async () => {
    const result = { success: true as const, message: "ok", data: [report], meta: pagination };
    mocks.get.mockResolvedValue({ data: result });

    await expect(siteManagerReportApi.list()).resolves.toBe(result);
    expect(mocks.get).toHaveBeenCalledWith("/fields/site-manager/reports", { params: { page: 1, pageSize: 20 }, signal: undefined });
  });

  it("merges list filters with pagination and respects the surface override", async () => {
    const signal = new AbortController().signal;
    const result = { success: true as const, message: "ok", data: [report], meta: pagination };
    mocks.get.mockResolvedValue({ data: result });

    await expect(siteManagerReportApi.list(3, 50, signal, "office", { projectId: "project-1", type: "URGENT" })).resolves.toBe(result);
    expect(mocks.get).toHaveBeenCalledWith("/office/reports", { params: { page: 3, pageSize: 50, projectId: "project-1", type: "URGENT" }, signal });
  });

  it("gets a report by id using the requested surface and unwraps data", async () => {
    const signal = new AbortController().signal;
    mocks.get.mockResolvedValue({ data: { success: true, message: "ok", data: report } });

    await expect(siteManagerReportApi.getById("report-1", signal, "fields/supervisor")).resolves.toBe(report);
    expect(mocks.get).toHaveBeenCalledWith("/fields/supervisor/reports/report-1", { signal });
  });

  it("creates a weekly report with the payload and unwraps the created item", async () => {
    mocks.post.mockResolvedValue({ data: { success: true, message: "created", data: report } });

    await expect(siteManagerReportApi.createWeekly(payload)).resolves.toBe(report);
    expect(mocks.post).toHaveBeenCalledWith("/fields/site-manager/reports/weekly", payload);
  });

  it("creates an urgent report with the payload and unwraps the created item", async () => {
    const urgentReport = { ...report, type: "URGENT" as const };
    mocks.post.mockResolvedValue({ data: { success: true, message: "created", data: urgentReport } });

    await expect(siteManagerReportApi.createUrgent(payload)).resolves.toBe(urgentReport);
    expect(mocks.post).toHaveBeenCalledWith("/fields/site-manager/reports/urgent", payload);
  });
});
