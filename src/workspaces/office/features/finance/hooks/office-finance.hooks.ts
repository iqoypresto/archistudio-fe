import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { officeFinanceApi } from "@/workspaces/office/features/finance/api/office-finance.api";

export function useOfficeExpenseListQuery(projectId: string, page: number) {
  return useQuery({
    queryKey: QUERY_KEYS.expenses.list("office", projectId, page),
    queryFn: ({ signal }) => officeFinanceApi.list(projectId, page, signal),
    enabled: Boolean(projectId),
    staleTime: 30_000,
  });
}

export function useOfficeExpenseSummaryQuery(projectId: string, weekStart: string) {
  return useQuery({
    queryKey: QUERY_KEYS.expenses.summary("office", projectId, weekStart),
    queryFn: ({ signal }) => officeFinanceApi.summary(projectId, weekStart, signal),
    enabled: Boolean(projectId && weekStart),
    staleTime: 30_000,
  });
}
