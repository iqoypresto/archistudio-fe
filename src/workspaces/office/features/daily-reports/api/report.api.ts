import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type {
  DailyReportDetail,
  ListReportsQuery,
  PaginatedReportsResponse,
} from "@/workspaces/office/features/daily-reports/types/report.types";

class ReportApi {

  async listReports(params?: ListReportsQuery, surface: ApiSurface = "office", signal?: AbortSignal): Promise<PaginatedReportsResponse> {
    const res = await api.get<PaginatedReportsResponse>(apiSurfacePath(surface, "/reports"), { params, signal });
    return res.data;
  }

  async getReportById(reportId: string, surface: ApiSurface = "office"): Promise<DailyReportDetail> {
    const res = await api.get<ApiResponse<DailyReportDetail>>(apiSurfacePath(surface, `/reports/${reportId}`));
    return res.data.data;
  }

}

export const reportApi = new ReportApi();
