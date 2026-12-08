import { QUERY_KEYS } from "@/core/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { expenseApi } from "@/workspaces/fields/site-manager/features/finance/api/expense.api";
import type { ApiSurface } from "@/core/api/api-surface";
import type { CreateExpensePayload } from "@/workspaces/fields/site-manager/features/finance/types/expense.types";

export function useExpenseListQuery(projectId: string, surface: ApiSurface = "fields/site-manager", page = 1, enabled = true) {
  return useQuery({ queryKey: QUERY_KEYS.expenses.list(surface, projectId, page), enabled: Boolean(projectId) && enabled, queryFn: ({ signal }) => expenseApi.list(projectId, surface, signal, page), staleTime: 30_000 });
}
export function useExpenseSummaryQuery(projectId: string, weekStart: string, surface: ApiSurface = "fields/site-manager", enabled = true) {
  return useQuery({ queryKey: QUERY_KEYS.expenses.summary(surface, projectId, weekStart), enabled: Boolean(projectId && weekStart) && enabled, queryFn: ({ signal }) => expenseApi.summary(projectId, weekStart, surface, signal), staleTime: 30_000 });
}
export function useCreateExpenseMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: CreateExpensePayload) => expenseApi.create(payload), onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.expenses.all }) });
}
