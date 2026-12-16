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
  search?: string;
}

export interface SupervisorLatenessParams {
  tier?: "ALL" | "GOOD" | "FAIR" | "LOW";
  projectId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const dashboardApi = {
  async getSupervisorLatenessView(params: SupervisorLatenessParams = {}) {
    return (await api.get<ApiResponse<SupervisorLatenessItem[]> & {
      summary: { totalSubmitted: number; avgRate: number; needsAttentionCount: number }
    }>("/office/dashboard/supervisor-lateness", { params })).data;
  },
  /** Mengambil ringkasan metrik KPI dan status area harian (US-12). */
  async getDashboardSummary(params: DashboardSummaryParams): Promise<DashboardSummaryResponse> {
    const trimmedSearch = params.search?.trim();
    const res = await api.get<ApiResponse<DashboardSummaryResponse>>("/office/dashboard/summary", {
      params: {
        ...(trimmedSearch ? { search: trimmedSearch } : {}),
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
