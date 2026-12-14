import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { DailyReportDetail, ListReportsQuery, PaginatedReportsResponse } from "../types/sm-supervisor-report.types";
class ReportApi {
  async listReports(params?: ListReportsQuery, signal?: AbortSignal): Promise<PaginatedReportsResponse> {
    return (await api.get<PaginatedReportsResponse>("/fields/site-manager/supervisor-reports", { params, signal })).data;
  }
  async getReportById(id: string, signal?: AbortSignal): Promise<DailyReportDetail> {
    return (await api.get<ApiResponse<DailyReportDetail>>(`/fields/site-manager/supervisor-reports/${id}`, { signal })).data.data;
  }
}
export const reportApi = new ReportApi();
