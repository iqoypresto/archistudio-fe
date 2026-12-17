import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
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
  const projectsQuery = useProjectsQuery(
    { page: 1, pageSize: 100 },
    { surface: "office", staleTime: 60_000 },
  );

  const projects = useMemo<FinanceProjectOption[]>(() => {
    const items = (projectsQuery.data?.data ?? []).map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      status: item.status,
    }));
    return items.sort(
      (a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9),
    );
  }, [projectsQuery.data]);

  return {
    projects,
    isLoading: projectsQuery.isLoading,
    isError: projectsQuery.isError && projects.length === 0,
    error: projectsQuery.error,
    refetch: () => projectsQuery.refetch(),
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
