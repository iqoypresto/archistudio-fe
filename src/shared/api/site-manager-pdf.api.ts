import { api } from "@/core/api/http-client";

export interface SiteManagerPdfFile {
  blob: Blob;
  fileName: string;
}

function extractFilename(contentDisposition?: string, fallback = "laporan-sm.pdf"): string {
  const utf8Match = contentDisposition?.match(/filename\*=UTF-8''([^;\n]+)/i)?.[1];
  if (utf8Match) {
    try {
      return decodeURIComponent(utf8Match.trim());
    } catch {
      return utf8Match.trim();
    }
  }
  return contentDisposition?.match(/filename="?([^";\n]+)"?/i)?.[1]?.trim() || fallback;
}

export async function getSiteManagerPdf(
  reportId: string,
  surface: "fields/site-manager" | "office",
  signal: AbortSignal,
): Promise<SiteManagerPdfFile> {
  const base = surface === "office" ? "/office/site-manager/reports" : "/fields/site-manager/reports";
  const response = await api.get<Blob>(`${base}/${encodeURIComponent(reportId)}/pdf`, {
    responseType: "blob",
    timeout: 75_000,
    signal,
  });
  if (!response.data.type.includes("application/pdf")) {
    throw new Error("Berkas PDF belum dapat dibuat. Coba kembali.");
  }
  const disposition = response.headers["content-disposition"] as string | undefined;
  return {
    blob: response.data,
    fileName: extractFilename(disposition, `laporan-sm-${reportId}.pdf`),
  };
}
