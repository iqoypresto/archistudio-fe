import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { expenseApi } from "../api/expense.api";
import type { CreateExpensePayload } from "../types/expense.types";

export function useExpenseContextQuery() {
  return useQuery({ queryKey: [...QUERY_KEYS.expenses.all, "supervisor-context"], queryFn: ({ signal }) => expenseApi.context(signal) });
}
export function useExpenseDetailQuery(id: string) {
  return useQuery({ queryKey: [...QUERY_KEYS.expenses.all, "supervisor-detail", id], queryFn: ({ signal }) => expenseApi.detail(id, signal) });
}
export function useExpensePeriodsQuery(projectId: string, areaId: string, page: number, month: string, enabled: boolean) {
  const queryKey = [...QUERY_KEYS.expenses.all, "supervisor-periods", projectId, areaId, month, page];
  return useQuery({ queryKey, placeholderData: scopedPlaceholder(queryKey, { indices: [4, 5] }), enabled,
    queryFn: ({ signal }) => expenseApi.periods(projectId, areaId, page, month || undefined, signal) });
}
export function useExpenseListQuery(projectId: string, areaId: string, weekStart: string, page: number) {
  return useQuery({ placeholderData: scopedPlaceholder([...QUERY_KEYS.expenses.all, "supervisor-list", projectId, areaId, weekStart, page], { indices: [5] }), queryKey: [...QUERY_KEYS.expenses.all, "supervisor-list", projectId, areaId, weekStart, page],
    enabled: Boolean(projectId && areaId), queryFn: ({ signal }) => expenseApi.list(projectId, "fields/supervisor", signal, page, areaId, weekStart) });
}
export function useExpenseSummaryQuery(projectId: string, areaId: string, weekStart: string) {
  return useQuery({ queryKey: [...QUERY_KEYS.expenses.all, "supervisor-summary", projectId, areaId, weekStart],
    enabled: Boolean(projectId && areaId), queryFn: ({ signal }) => expenseApi.summary(projectId, weekStart, "fields/supervisor", signal, areaId) });
}
export function useCreateExpenseMutation() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ signal, ...payload }: CreateExpensePayload & { signal?: AbortSignal }) => expenseApi.create(payload, signal),
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.expenses.all, refetchType: "none" }) });
}
