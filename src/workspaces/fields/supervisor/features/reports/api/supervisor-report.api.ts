import { getCsrfToken } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type {
  DailyReportDetail,
  ListArchivedReportsQuery,
  PaginatedArchivedReportsResponse,
  ListReportsQuery,
  PaginatedReportsResponse,
  SubmitReportPayload,
} from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export class ReportApi {
  async createUploadSession(payload: { areaId: string; reportDate: string; reportId?: string }): Promise<{ sessionId: string; expiresAt: string }> {
    const res = await api.post<ApiResponse<{ sessionId: string; expiresAt: string }>>(
      apiSurfacePath("fields/supervisor", "/reports/upload-sessions"), payload
    );
    return res.data.data;
  }

  async cancelUploadSession(sessionId: string): Promise<{ cancelled: boolean; photosDeleted: number; cleanupPending: boolean }> {
    const res = await api.delete<ApiResponse<{ cancelled: boolean; photosDeleted: number; cleanupPending: boolean }>>(
      apiSurfacePath("fields/supervisor", `/reports/upload-sessions/${sessionId}`),
      { timeout: 60_000 },
    );
    return res.data.data;
  }

  cancelUploadSessionOnPageHide(sessionId: string): void {
    void getCsrfToken().then((csrfToken) => fetch(
      `${api.defaults.baseURL}/fields/supervisor/reports/upload-sessions/${sessionId}`,
      { method: "DELETE", credentials: "include", keepalive: true, headers: { "X-CSRF-Token": csrfToken } },
    )).catch(() => undefined);
  }

  async listArchive(params: ListArchivedReportsQuery, signal?: AbortSignal): Promise<PaginatedArchivedReportsResponse> {
    const res = await api.get<PaginatedArchivedReportsResponse>(apiSurfacePath("office", "/reports/archive"), { params, signal });
    return res.data;
  }

  async listReports(params?: ListReportsQuery, surface: ApiSurface = "office", signal?: AbortSignal): Promise<PaginatedReportsResponse> {
    const res = await api.get<PaginatedReportsResponse>(apiSurfacePath(surface, "/reports"), { params, signal });
    return res.data;
  }

  async getReportById(reportId: string, surface: ApiSurface = "office"): Promise<DailyReportDetail> {
    const res = await api.get<ApiResponse<DailyReportDetail>>(apiSurfacePath(surface, `/reports/${reportId}`));
    return res.data.data;
  }

  async submitNew(payload: SubmitReportPayload & { sessionId: string }): Promise<DailyReportDetail> {
    const res = await api.post<ApiResponse<DailyReportDetail>>(apiSurfacePath("fields/supervisor", "/reports/submit"), payload);
    return res.data.data;
  }

}

export const reportApi = new ReportApi();
