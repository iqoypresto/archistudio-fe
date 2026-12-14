import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { siteManagerReportApi } from "@/workspaces/fields/site-manager/features/reports/api/site-manager-report.api";
import type { CreateSiteManagerReportPayload } from "@/workspaces/fields/site-manager/features/reports/types/site-manager-report.types";
import type { ApiSurface } from "@/core/api/api-surface";


export function useSiteManagerReportObligationsQuery(filters: { projectId?: string; page?: number } = {}) {
  return useQuery({
    placeholderData: scopedPlaceholder([...QUERY_KEYS.siteManagerReports.obligations, filters], { fields: ["page"] }),
    queryKey: [...QUERY_KEYS.siteManagerReports.obligations, filters],
    queryFn: ({ signal }) => siteManagerReportApi.obligations(signal, filters),
    staleTime: 30_000,
  });
}

export function useSiteManagerReportHistoryQuery(page = 1, pageSize = 20, surface: ApiSurface = "fields/site-manager", filters: { projectId?: string; type?: string } = {}) {
  return useQuery({
    placeholderData: surface === "fields/site-manager" ? scopedPlaceholder([...QUERY_KEYS.siteManagerReports.history(surface, page, pageSize), filters], { indices: [4], fields: ["type"] }) : undefined,
    queryKey: [...QUERY_KEYS.siteManagerReports.history(surface, page, pageSize), filters],
    queryFn: ({ signal }) => siteManagerReportApi.list(page, pageSize, signal, surface, filters),
  });
}

export function useSiteManagerReportDetailQuery(reportId: string, surface: ApiSurface = "fields/site-manager") {
  return useQuery({
    queryKey: QUERY_KEYS.siteManagerReports.detail(surface, reportId),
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
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.siteManagerReports.all }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.fieldBootstrap.all }),
      ]);
      toast.success("Laporan Site Manager berhasil dikirim.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Gagal mengirim laporan."),
  });
}
