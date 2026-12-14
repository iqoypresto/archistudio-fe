import { api } from "@/core/api/http-client";
import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { ExpenseCategory, ExpenseItem, ExpenseSummary } from "../types/expense.types";
export interface ManagerFinanceScope { projectId: string; weekStart: string; areaId?: string; category?: ExpenseCategory; page: number; sortBy?: "newest" | "oldest" | "highest" }
export interface ManagerFinanceContext { projects: { id: string; code: string; name: string }[]; areas: { id: string; code: string; name: string; projectId: string }[] }
export interface ManagerFinanceSummary extends ExpenseSummary { transactionCount: number; proofPhotoCount: number; areaBreakdown: { areaId: string; code: string; name: string; amount: string; transactionCount: number; proofPhotoCount: number; percentage: number; supervisors: { id: string; name: string }[] }[] }
const base = "/fields/site-manager/expenses";
export const managerFinanceApi = {
  async context(weekStart: string, signal?: AbortSignal) { return (await api.get<ApiResponse<ManagerFinanceContext>>(`${base}/context`, { params: { weekStart }, signal })).data.data; },
  async list(scope: ManagerFinanceScope, signal?: AbortSignal) {
    const end = new Date(Date.parse(scope.weekStart + "T00:00:00Z") + 6 * 86400000).toISOString().slice(0, 10);
    return (await api.get<PaginatedResponse<ExpenseItem>>(base, { params: { projectId: scope.projectId, areaId: scope.areaId, category: scope.category, dateFrom: scope.weekStart, dateTo: end, page: scope.page, pageSize: 20, sortBy: scope.sortBy }, signal })).data;
  },
  async summary(scope: ManagerFinanceScope, signal?: AbortSignal) {
    return (await api.get<ApiResponse<ManagerFinanceSummary>>(`${base}/weekly-summary`, { params: scope, signal })).data.data;
  },
  async export(scope: ManagerFinanceScope, signal?: AbortSignal) {
    return (await api.get<Blob>(`${base}/export.xlsx`, { params: scope, signal, responseType: "blob" })).data;
  },
};
