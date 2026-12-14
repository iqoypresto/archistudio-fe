import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { useQuery } from "@tanstack/react-query";
import { managerFinanceApi, type ManagerFinanceScope } from "../api/manager-finance.api";
export function useManagerFinanceContext(weekStart: string) {
  return useQuery({ queryKey: ["site-manager", "finance", "context", weekStart], queryFn: ({ signal }) => managerFinanceApi.context(weekStart, signal) });
}
export function useManagerFinanceSummary(scope: ManagerFinanceScope, enabled: boolean) {
  return useQuery({ queryKey: ["site-manager", "finance", "summary", scope.projectId, scope.weekStart, scope.areaId, scope.category],
    queryFn: ({ signal }) => managerFinanceApi.summary(scope, signal), enabled });
}
export function useManagerFinance(scope: ManagerFinanceScope, enabled: boolean, listEnabled = true) {
  const list = useQuery({ placeholderData: scopedPlaceholder(["site-manager", "finance", "list", scope], { fields: ["page", "sortBy"] }), queryKey: ["site-manager", "finance", "list", scope], queryFn: ({ signal }) => managerFinanceApi.list(scope, signal), enabled: enabled && listEnabled });
  const summary = useManagerFinanceSummary(scope, enabled);
  return { list, summary };
}
