import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { CreateExpensePayload, ExpenseItem, ExpenseSummary } from "@/workspaces/fields/site-manager/features/finance/types/expense.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const expenseApi = {
  async list(projectId: string, surface: ApiSurface, signal?: AbortSignal, page = 1) {
    const res = await api.get<PaginatedResponse<ExpenseItem>>(apiSurfacePath(surface, "/expenses"), { params: { projectId, page, pageSize: 30 }, signal });
    return res.data;
  },
  async summary(projectId: string, weekStart: string, surface: ApiSurface, signal?: AbortSignal) {
    const res = await api.get<ApiResponse<ExpenseSummary>>(apiSurfacePath(surface, "/expenses/weekly-summary"), { params: { projectId, weekStart }, signal });
    return res.data.data;
  },
  async exportCsv(projectId: string, weekStart: string, surface: ApiSurface): Promise<Blob> {
    const res = await api.get(apiSurfacePath(surface, "/expenses/export"), { params: { projectId, weekStart }, responseType: "blob" });
    return res.data as Blob;
  },
  async create(payload: CreateExpensePayload) {
    const res = await api.post<ApiResponse<ExpenseItem>>(apiSurfacePath("fields/site-manager", "/expenses"), payload);
    return res.data.data;
  },
};
