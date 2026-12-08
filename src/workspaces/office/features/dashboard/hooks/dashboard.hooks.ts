import { QUERY_KEYS } from "@/core/api/query-keys";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  dashboardApi,
  type DashboardSummaryParams,
  type SupervisorLatenessParams,
} from "@/workspaces/office/features/dashboard/api/dashboard.api";
import {
  pdfExportApi,
  type DailyRangePdfParams,
  type ExportPdfParams,
  type MonthlyPdfParams,
} from "@/workspaces/office/features/daily-reports/api/pdf-export.api";



export function useDashboardSummary(
  params: DashboardSummaryParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard.summary(params),
    queryFn: () => dashboardApi.getDashboardSummary(params),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useSupervisorLateness(
  params: SupervisorLatenessParams = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard.supervisorLateness(params),
    queryFn: () => dashboardApi.getSupervisorLatenessView(params),
    enabled: options.enabled ?? true,
  });
}

export function useFetchDailyReportPdfMutation() {
  return useMutation({
    mutationFn: (params: ExportPdfParams) => pdfExportApi.fetchDailyReportPdf(params),
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Gagal menyiapkan pratinjau PDF laporan.";
      toast.error(message);
    },
  });
}

export function useFetchMonthlyReportPdfMutation() {
  return useMutation({
    mutationFn: (params: MonthlyPdfParams) => pdfExportApi.fetchMonthlyReportPdf(params),
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Gagal menyiapkan pratinjau PDF bulanan.";
      toast.error(message);
    },
  });
}

export function useFetchDailyReportRangePdfMutation() {
  return useMutation({
    mutationFn: (params: DailyRangePdfParams) => pdfExportApi.fetchDailyReportRangePdf(params),
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Gagal menyiapkan pratinjau PDF rentang tanggal.";
      toast.error(message);
    },
  });
}

export function useExportDailyReportPdfMutation() {
  return useMutation({
    mutationFn: (params: ExportPdfParams) => pdfExportApi.downloadDailyReportPdf(params),
    onSuccess: () => {
      toast.success("File PDF Laporan Harian berhasil diunduh.");
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Gagal mengunduh PDF laporan.";
      toast.error(message);
    },
  });
}

export function useFetchSingleReportPdfMutation() {
  return useMutation({
    mutationFn: (params: { reportId: string; reportNumber: string }) =>
      pdfExportApi.fetchSingleReportPdf(params.reportId, params.reportNumber),
  });
}
