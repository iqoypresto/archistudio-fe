import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { siteManagerReportApi } from "@/lib/api/site-manager-report.api";
import type {
  CreateSiteManagerReportPayload,
  ListOfficeSiteManagerReportsQuery,
} from "@/types/api/site-manager-report.types";
import type { ApiSurface } from "@/lib/api/api-surface";

export const SITE_MANAGER_REPORT_QUERY_KEY = ["site-manager", "reports"] as const;

export function useSiteManagerReportObligationsQuery() {
  return useQuery({
    queryKey: [...SITE_MANAGER_REPORT_QUERY_KEY, "obligations"],
    queryFn: ({ signal }) => siteManagerReportApi.obligations(signal),
    staleTime: 30_000,
  });
}

export function useSiteManagerReportHistoryQuery(page = 1, pageSize = 20, surface: ApiSurface = "field") {
  return useQuery({
    queryKey: [...SITE_MANAGER_REPORT_QUERY_KEY, surface, "history", page, pageSize],
    queryFn: ({ signal }) => siteManagerReportApi.list(page, pageSize, signal, surface),
  });
}

export function useOfficeSiteManagerReportsQuery(
  query: ListOfficeSiteManagerReportsQuery,
  options?: { keepPreviousData?: boolean },
) {
  return useQuery({
    queryKey: [...SITE_MANAGER_REPORT_QUERY_KEY, "office", "list", query],
    queryFn: ({ signal }) => siteManagerReportApi.listOffice(query, signal),
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
  });
}

export function useSiteManagerReportDetailQuery(reportId: string, surface: ApiSurface = "field") {
  return useQuery({
    queryKey: [...SITE_MANAGER_REPORT_QUERY_KEY, surface, "detail", reportId],
    queryFn: ({ signal }) => siteManagerReportApi.getById(reportId, signal, surface),
    enabled: Boolean(reportId),
  });
}

export function useCreateSiteManagerReportMutation(type: "WEEKLY" | "URGENT") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSiteManagerReportPayload) => type === "WEEKLY"
      ? siteManagerReportApi.createWeekly(payload)
      : siteManagerReportApi.createUrgent(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: SITE_MANAGER_REPORT_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["field", "bootstrap"] }),
      ]);
      toast.success("Laporan Site Manager berhasil dikirim.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Gagal mengirim laporan."),
  });
}
