import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { CreateSiteManagerReportPayload, SiteManagerReportListItem, ManagerObligations } from "@/workspaces/fields/site-manager/features/reports/types/site-manager-report.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const siteManagerReportApi = {
  async obligations(signal?: AbortSignal, filters: { projectId?: string; page?: number } = {}): Promise<ManagerObligations> {
    const response = await api.get<ApiResponse<ManagerObligations>>("/fields/site-manager/reports/obligations", { signal, params: filters });
    return response.data.data;
  },
  async list(page = 1, pageSize = 20, signal?: AbortSignal, surface: ApiSurface = "fields/site-manager", filters: { projectId?: string; type?: string } = {}): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, "/reports"), { params: { page, pageSize, ...filters }, signal });
    return response.data;
  },
  async getById(reportId: string, signal?: AbortSignal, surface: ApiSurface = "fields/site-manager"): Promise<SiteManagerReportListItem> {
    const response = await api.get<ApiResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, `/reports/${reportId}`), { signal });
    return response.data.data;
  },
  async createWeekly(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/fields/site-manager/reports/weekly", payload);
    return response.data.data;
  },
  async createUrgent(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/fields/site-manager/reports/urgent", payload);
    return response.data.data;
  },
};
