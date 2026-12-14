import { api } from "@/core/api/http-client";

export type ManagerPdfKind = "site-manager" | "supervisor";
export interface ManagerPdfTransfer { loaded: number; total: number | null; percentage: number | null }

export async function downloadManagerReportPdf(reportId: string, kind: ManagerPdfKind, signal: AbortSignal, onProgress?: (progress: ManagerPdfTransfer) => void) {
  const resource = kind === "supervisor" ? "supervisor-reports" : "reports";
  const response = await api.get<Blob>(`/fields/site-manager/${resource}/${encodeURIComponent(reportId)}/pdf`, {
    responseType: "blob", signal, timeout: 60_000,
    onDownloadProgress: event => {
      const total = typeof event.total === "number" && Number.isFinite(event.total) && event.total > 0 ? event.total : null;
      onProgress?.({ loaded: event.loaded, total, percentage: total ? Math.min(100, Math.round(event.loaded / total * 100)) : null });
    },
  });
  if (!response.data.type.includes("application/pdf")) throw new Error("PDF belum dapat dibuat. Silakan coba lagi.");
  return response.data;
}
