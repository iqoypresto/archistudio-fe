import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type {
  ListMyReportWorkItemsQuery,
  PaginatedSupervisorReportWorkItems,
  SupervisorAreaTaskStatus,
} from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";

class ReportObligationApi {
  async getMyAreasStatus(): Promise<SupervisorAreaTaskStatus[]> {
    const res = await api.get<ApiResponse<SupervisorAreaTaskStatus[]>>(
      "/fields/supervisor/reports/my-areas-status"
    );
    return res.data.data;
  }

  async listMyReportWorkItems(query: ListMyReportWorkItemsQuery, signal?: AbortSignal): Promise<PaginatedSupervisorReportWorkItems> {
    const res = await api.get<PaginatedSupervisorReportWorkItems>(
      "/fields/supervisor/reports/my-obligations",
      { params: query, signal },
    );
    return res.data;
  }
}

export const reportObligationApi = new ReportObligationApi();
