import type { ApiResponse } from "@/core/types/api.types";
import type {
  ListMyReportWorkItemsQuery,
  PaginatedSupervisorReportWorkItems,
  SupervisorAreaTaskStatus,
} from "@/workspaces/fields/supervisor/features/reports/types/report-lock.types";
import { api } from "@/core/api/http-client";

export class ReportLockApi {
  async getMyAreasStatus(): Promise<SupervisorAreaTaskStatus[]> {
    const res = await api.get<ApiResponse<SupervisorAreaTaskStatus[]>>(
      "/field/reports/my-areas-status"
    );
    return res.data.data;
  }

  async listMyReportWorkItems(query: ListMyReportWorkItemsQuery): Promise<PaginatedSupervisorReportWorkItems> {
    const res = await api.get<PaginatedSupervisorReportWorkItems>(
      "/field/reports/my-obligations",
      { params: query },
    );
    return res.data;
  }
}

export const reportLockApi = new ReportLockApi();
