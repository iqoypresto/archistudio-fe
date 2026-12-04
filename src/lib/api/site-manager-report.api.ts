import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  CreateSiteManagerReportPayload,
  ListOfficeSiteManagerReportsQuery,
  SiteManagerReportListItem,
  SiteManagerReportObligation,
} from "@/types/api/site-manager-report.types";
import { api } from "./axios";
import { apiSurfacePath, type ApiSurface } from "./api-surface";

export const siteManagerReportApi = {
  async obligations(signal?: AbortSignal): Promise<SiteManagerReportObligation[]> {
    const response = await api.get<ApiResponse<SiteManagerReportObligation[]>>("/field/site-manager/reports/obligations", { signal });
    return response.data.data;
  },
  async list(page = 1, pageSize = 20, signal?: AbortSignal, surface: ApiSurface = "field"): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, "/site-manager/reports"), { params: { page, pageSize }, signal });
    return response.data;
  },
  async listOffice(
    params?: ListOfficeSiteManagerReportsQuery,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(
      apiSurfacePath("office", "/site-manager/reports"),
      { params, signal },
    );
    return response.data;
  },
  async getById(reportId: string, signal?: AbortSignal, surface: ApiSurface = "field"): Promise<SiteManagerReportListItem> {
    const response = await api.get<ApiResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, `/site-manager/reports/${reportId}`), { signal });
    return response.data.data;
  },
  async createWeekly(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/field/site-manager/reports/weekly", payload);
    return response.data.data;
  },
  async createUrgent(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/field/site-manager/reports/urgent", payload);
    return response.data.data;
  },
};
