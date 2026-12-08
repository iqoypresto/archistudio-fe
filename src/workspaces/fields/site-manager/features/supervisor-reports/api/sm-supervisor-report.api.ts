import type { ApiResponse } from "@/core/types/api.types";
import type { DailyReportDetail, ListReportsQuery, PaginatedReportsResponse } from "../types/sm-supervisor-report.types";
import { api } from "@/core/api/http-client";
import type { ApiSurface } from "@/core/api/api-surface";
export class ReportApi {
  async listReports(params?: ListReportsQuery, _surface: ApiSurface = "fields/site-manager", signal?: AbortSignal): Promise<PaginatedReportsResponse> {
    void _surface;
    return (await api.get<PaginatedReportsResponse>("/fields/site-manager/supervisor-reports", { params, signal })).data;
  }
  async getReportById(id: string, _surface: ApiSurface = "fields/site-manager"): Promise<DailyReportDetail> {
    void _surface;
    return (await api.get<ApiResponse<DailyReportDetail>>(`/fields/site-manager/supervisor-reports/${id}`)).data.data;
  }
}
export const reportApi = new ReportApi();
