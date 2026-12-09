import type { ExpenseContext } from "../types/expense-context.types";
import { shiftDays } from "../lib/expense.utils";
import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { CreateExpensePayload, ExpenseItem, ExpenseSummary } from "@/workspaces/fields/supervisor/features/finance/types/expense.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const expenseApi = {
  async context(signal?: AbortSignal) { return (await api.get<ApiResponse<ExpenseContext>>("/fields/supervisor/expenses/context", { signal })).data.data; },
  async list(projectId: string, surface: ApiSurface, signal?: AbortSignal, page = 1, areaId?: string, weekStart?: string) {
    const res = await api.get<PaginatedResponse<ExpenseItem>>(apiSurfacePath(surface, "/expenses"), { params: { projectId, areaId, page, pageSize: 10, dateFrom: weekStart, dateTo: weekStart ? shiftDays(weekStart, 6) : undefined }, signal });
    return res.data;
  },
  async summary(projectId: string, weekStart: string, surface: ApiSurface, signal?: AbortSignal, areaId?: string) {
    const res = await api.get<ApiResponse<ExpenseSummary>>(apiSurfacePath(surface, "/expenses/weekly-summary"), { params: { projectId, areaId, weekStart }, signal });
    return res.data.data;
  },
  async exportCsv(projectId: string, weekStart: string, surface: ApiSurface): Promise<Blob> {
    const res = await api.get(apiSurfacePath(surface, "/expenses/export"), { params: { projectId, weekStart }, responseType: "blob" });
    return res.data as Blob;
  },
  async create(payload: CreateExpensePayload, signal?: AbortSignal) {
    const res = await api.post<ApiResponse<ExpenseItem>>(apiSurfacePath("fields/supervisor", "/expenses"), payload, { signal });
    return res.data.data;
  },
};
