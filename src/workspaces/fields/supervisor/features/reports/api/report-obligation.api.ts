import type { ApiResponse } from "@/core/types/api.types";
import type {
  ListMyReportWorkItemsQuery,
  PaginatedSupervisorReportWorkItems,
  SupervisorAreaTaskStatus,
} from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";
import { api } from "@/core/api/http-client";

export class ReportObligationApi {
  async getMyAreasStatus(): Promise<SupervisorAreaTaskStatus[]> {
    const res = await api.get<ApiResponse<SupervisorAreaTaskStatus[]>>(
      "/fields/supervisor/reports/my-areas-status"
    );
    return res.data.data;
  }

  async listMyReportWorkItems(query: ListMyReportWorkItemsQuery): Promise<PaginatedSupervisorReportWorkItems> {
    const res = await api.get<PaginatedSupervisorReportWorkItems>(
      "/fields/supervisor/reports/my-obligations",
      { params: query },
    );
    return res.data;
  }
}

export const reportObligationApi = new ReportObligationApi();
