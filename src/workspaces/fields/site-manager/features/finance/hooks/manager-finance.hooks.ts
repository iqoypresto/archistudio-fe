import { useQuery } from "@tanstack/react-query";
import { managerFinanceApi, type ManagerFinanceScope } from "../api/manager-finance.api";
export function useManagerFinanceContext() { return useQuery({ queryKey: ["site-manager", "finance", "context"], queryFn: ({ signal }) => managerFinanceApi.context(signal) }); }
export function useManagerFinance(scope: ManagerFinanceScope, enabled: boolean) {
  const list = useQuery({ queryKey: ["site-manager", "finance", "list", scope], queryFn: ({ signal }) => managerFinanceApi.list(scope, signal), enabled });
  const summary = useQuery({ queryKey: ["site-manager", "finance", "summary", scope.projectId, scope.weekStart, scope.areaId, scope.category], queryFn: ({ signal }) => managerFinanceApi.summary(scope, signal), enabled });
  return { list, summary };
}
