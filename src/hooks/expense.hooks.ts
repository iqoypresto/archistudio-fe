import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { expenseApi } from "@/lib/api/expense.api";
import type { ApiSurface } from "@/lib/api/api-surface";
import type { CreateExpensePayload, ListOfficeExpensesQuery } from "@/types/api/expense.types";

export const EXPENSE_QUERY_KEY = ["expenses"] as const;
export function useExpenseListQuery(projectId: string, surface: ApiSurface = "field", page = 1, enabled = true) {
  return useQuery({ queryKey: [...EXPENSE_QUERY_KEY, surface, projectId, page], enabled: Boolean(projectId) && enabled, queryFn: ({ signal }) => expenseApi.list(projectId, surface, signal, page), staleTime: 30_000 });
}
export function useOfficeExpensesQuery(
  query: ListOfficeExpensesQuery,
  options?: { keepPreviousData?: boolean },
) {
  return useQuery({
    queryKey: [...EXPENSE_QUERY_KEY, "office", "list", query],
    queryFn: ({ signal }) => expenseApi.listOffice(query, signal),
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
    staleTime: 30_000,
  });
}
export function useExpenseSummaryQuery(projectId: string, weekStart: string, surface: ApiSurface = "field", enabled = true) {
  return useQuery({ queryKey: [...EXPENSE_QUERY_KEY, "summary", surface, projectId, weekStart], enabled: Boolean(projectId && weekStart) && enabled, queryFn: ({ signal }) => expenseApi.summary(projectId, weekStart, surface, signal), staleTime: 30_000 });
}
export function useCreateExpenseMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: CreateExpensePayload) => expenseApi.create(payload), onSuccess: () => client.invalidateQueries({ queryKey: EXPENSE_QUERY_KEY }) });
}

export function useReviseExpenseMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (params: { expenseId: string; payload: Parameters<typeof expenseApi.revise>[1] }) => expenseApi.revise(params.expenseId, params.payload), onSuccess: () => client.invalidateQueries({ queryKey: EXPENSE_QUERY_KEY }) });
}

export function useRequestExpenseRevisionMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (params: { expenseId: string; reason: string; surface: ApiSurface }) => expenseApi.requestRevision(params.expenseId, params.reason, params.surface), onSuccess: () => client.invalidateQueries({ queryKey: EXPENSE_QUERY_KEY }) });
}
