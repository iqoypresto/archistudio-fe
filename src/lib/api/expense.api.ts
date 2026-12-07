import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type {
  CreateExpensePayload,
  ExpenseItem,
  ExpenseSummary,
  ListOfficeExpensesQuery,
} from "@/types/api/expense.types";
import { api } from "./axios";
import { apiSurfacePath, type ApiSurface } from "./api-surface";

export const expenseApi = {
  async list(projectId: string, surface: ApiSurface, signal?: AbortSignal, page = 1) {
    const res = await api.get<PaginatedResponse<ExpenseItem>>(apiSurfacePath(surface, "/expenses"), { params: { projectId, page, pageSize: 30 }, signal });
    return res.data;
  },
  async listOffice(params?: ListOfficeExpensesQuery, signal?: AbortSignal) {
    const res = await api.get<PaginatedResponse<ExpenseItem>>(apiSurfacePath("office", "/expenses"), { params, signal });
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
    const res = await api.post<ApiResponse<ExpenseItem>>(apiSurfacePath("field", "/expenses"), payload);
    return res.data.data;
  },
};
