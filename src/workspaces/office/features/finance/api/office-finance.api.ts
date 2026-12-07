import { api } from "@/core/api/http-client";
import { apiSurfacePath } from "@/core/api/api-surface";
import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { ExpenseItem, ExpenseSummary } from "@/workspaces/office/features/finance/types/expense.types";

export const officeFinanceApi = {
  async list(projectId: string, page: number, signal?: AbortSignal) {
    const response = await api.get<PaginatedResponse<ExpenseItem>>(
      apiSurfacePath("office", "/expenses"),
      { params: { projectId, page, pageSize: 30 }, signal },
    );
    return response.data;
  },

  async summary(projectId: string, weekStart: string, signal?: AbortSignal) {
    const response = await api.get<ApiResponse<ExpenseSummary>>(
      apiSurfacePath("office", "/expenses/weekly-summary"),
      { params: { projectId, weekStart }, signal },
    );
    return response.data.data;
  },

  async exportCsv(projectId: string, weekStart: string): Promise<Blob> {
    const response = await api.get(apiSurfacePath("office", "/expenses/export"), {
      params: { projectId, weekStart },
      responseType: "blob",
    });
    return response.data as Blob;
  },
};
