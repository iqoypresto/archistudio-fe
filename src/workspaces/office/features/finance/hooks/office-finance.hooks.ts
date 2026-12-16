import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import {
  useArchivedProjectsQuery,
  useProjectsQuery,
} from "@/workspaces/office/features/projects/hooks/project.hooks";
import { officeFinanceApi } from "@/workspaces/office/features/finance/api/office-finance.api";
import type {
  FinanceProjectOption,
  OfficeExpenseListParams,
  OfficeExpenseSummaryParams,
} from "@/workspaces/office/features/finance/types/expense.types";

const STATUS_ORDER: Record<string, number> = {
  BERJALAN: 0,
  PERSIAPAN: 1,
  SELESAI: 2,
};

export function useFinanceProjectsQuery() {
  const activeQuery = useProjectsQuery(
    { page: 1, pageSize: 100 },
    { surface: "office", staleTime: 60_000 },
  );
  const archiveQuery = useArchivedProjectsQuery();

  const projects = useMemo<FinanceProjectOption[]>(() => {
    const map = new Map<string, FinanceProjectOption>();
    for (const item of activeQuery.data?.data ?? []) {
      map.set(item.id, { id: item.id, code: item.code, name: item.name, status: item.status });
    }
    for (const group of archiveQuery.data?.groups ?? []) {
      for (const item of group.projects) {
        if (!map.has(item.id)) {
          map.set(item.id, { id: item.id, code: item.code, name: item.name, status: item.status });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9),
    );
  }, [activeQuery.data, archiveQuery.data]);

  return {
    projects,
    isLoading: activeQuery.isLoading || (projects.length === 0 && archiveQuery.isLoading),
    isError: activeQuery.isError && projects.length === 0,
    error: activeQuery.error ?? archiveQuery.error,
    refetch: () => Promise.all([activeQuery.refetch(), archiveQuery.refetch()]),
  };
}

export function useOfficeExpenseListQuery(params: OfficeExpenseListParams) {
  const queryKey = QUERY_KEYS.expenses.officeList(params);
  return useQuery({
    queryKey,
    queryFn: ({ signal }) => officeFinanceApi.list(params, signal),
    enabled: Boolean(params.projectId && params.dateFrom && params.dateTo),
    staleTime: 30_000,
    placeholderData: scopedPlaceholder(queryKey, { fields: ["page", "sortBy"] }),
  });
}

export function useOfficeExpenseSummaryQuery(params: OfficeExpenseSummaryParams) {
  return useQuery({
    queryKey: QUERY_KEYS.expenses.officeSummary(params),
    queryFn: ({ signal }) => officeFinanceApi.summary(params, signal),
    enabled: Boolean(params.projectId && params.anchorDate),
    staleTime: 30_000,
  });
}
