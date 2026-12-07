import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type {
  DashboardStatusFilter,
  DashboardSummaryResponse,
  SupervisorLatenessItem,
} from "@/workspaces/office/features/dashboard/types/dashboard.types";

export interface DashboardSummaryParams {
  projectId?: string;
  date?: string;
  statusFilter?: DashboardStatusFilter;
}

export interface SupervisorLatenessParams {
  projectId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const dashboardApi = {
  /** Mengambil ringkasan metrik KPI dan status area harian (US-12). */
  async getDashboardSummary(params: DashboardSummaryParams): Promise<DashboardSummaryResponse> {
    const res = await api.get<ApiResponse<DashboardSummaryResponse>>("/office/dashboard/summary", {
      params: {
        ...(params.projectId ? { projectId: params.projectId } : {}),
        ...(params.date ? { date: params.date } : {}),
        ...(params.statusFilter && params.statusFilter !== "ALL"
          ? { statusFilter: params.statusFilter }
          : {}),
      },
    });
    return res.data.data;
  },

  /** Mengambil statistik dan rasio keterlambatan per supervisor (BR-21). */
  async getSupervisorLateness(
    params: SupervisorLatenessParams = {},
  ): Promise<SupervisorLatenessItem[]> {
    const res = await api.get<ApiResponse<SupervisorLatenessItem[]>>(
      "/office/dashboard/supervisor-lateness",
      { params },
    );
    return res.data.data;
  },

};
