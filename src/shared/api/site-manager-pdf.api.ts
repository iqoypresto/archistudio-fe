import { api } from "@/core/api/http-client";
export async function getSiteManagerPdf(reportId: string, surface: "fields/site-manager" | "office", signal: AbortSignal) {
  const base = surface === "office" ? "/office/site-manager/reports" : "/fields/site-manager/reports";
  const response = await api.get<Blob>(`${base}/${encodeURIComponent(reportId)}/pdf`, { responseType: "blob", signal });
  if (!response.data.type.includes("application/pdf")) throw new Error("Berkas PDF belum dapat dibuat. Coba kembali.");
  return response.data;
}
