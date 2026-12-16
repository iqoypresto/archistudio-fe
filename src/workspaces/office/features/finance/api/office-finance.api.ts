import { api } from "@/core/api/http-client";
import { apiSurfacePath } from "@/core/api/api-surface";
import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import { resolveFinancePeriodRange } from "@/workspaces/office/features/finance/lib/finance-period.helper";
import type {
  ExpenseItem,
  OfficeExpenseExportResult,
  OfficeExpenseListParams,
  OfficeExpenseSummary,
  OfficeExpenseSummaryParams,
} from "@/workspaces/office/features/finance/types/expense.types";

const DEFAULT_PAGE_SIZE = 30;

function readHeaderValue(headers: unknown, name: string): string | null {
  if (!headers || typeof headers !== "object") return null;
  if ("get" in headers && typeof headers.get === "function") {
    const value: unknown = headers.get(name);
    return typeof value === "string" ? value : null;
  }
  const record = headers as Record<string, unknown>;
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(record)) {
    if (key.toLowerCase() === target && typeof value === "string") return value;
  }
  return null;
}

function extractFilenameFromDisposition(headerValue: string | null, fallback: string): string {
  if (!headerValue) return fallback;
  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      const decoded = decodeURIComponent(utf8Match[1].trim()).replace(/[\\/]/g, "");
      if (decoded) return decoded;
    } catch {
      // Fallback to standard filename attribute.
    }
  }
  const plainMatch = /filename="?([^";]+)"?/i.exec(headerValue);
  const candidate = plainMatch?.[1]?.trim().replace(/[\\/]/g, "");
  return candidate || fallback;
}

function buildPeriodQuery(params: OfficeExpenseSummaryParams): Record<string, string> {
  return {
    projectId: params.projectId,
    period: params.period,
    anchorDate: params.anchorDate,
    ...(params.areaId ? { areaId: params.areaId } : {}),
    ...(params.category ? { category: params.category } : {}),
  };
}

async function downloadExport(
  path: "/expenses/export" | "/expenses/export-xlsx",
  extension: "csv" | "xlsx",
  params: OfficeExpenseSummaryParams,
): Promise<OfficeExpenseExportResult> {
  const response = await api.get(apiSurfacePath("office", path), {
    params: buildPeriodQuery(params),
    responseType: "blob",
  });
  const { dateFrom } = resolveFinancePeriodRange(params.period, params.anchorDate);
  const fallback = `pengeluaran-${params.period}-${dateFrom}.${extension}`;
  const disposition = readHeaderValue(response.headers, "content-disposition");
  return {
    blob: response.data as Blob,
    fileName: extractFilenameFromDisposition(disposition, fallback),
  };
}

export const officeFinanceApi = {
  async list(params: OfficeExpenseListParams, signal?: AbortSignal) {
    const response = await api.get<PaginatedResponse<ExpenseItem>>(
      apiSurfacePath("office", "/expenses"),
      {
        params: {
          projectId: params.projectId,
          dateFrom: params.dateFrom,
          dateTo: params.dateTo,
          ...(params.areaId ? { areaId: params.areaId } : {}),
          ...(params.category ? { category: params.category } : {}),
          ...(params.sortBy ? { sortBy: params.sortBy } : {}),
          page: params.page,
          pageSize: params.pageSize ?? DEFAULT_PAGE_SIZE,
        },
        signal,
      },
    );
    return response.data;
  },

  async summary(params: OfficeExpenseSummaryParams, signal?: AbortSignal) {
    const response = await api.get<ApiResponse<OfficeExpenseSummary>>(
      apiSurfacePath("office", "/expenses/summary"),
      { params: buildPeriodQuery(params), signal },
    );
    return response.data.data;
  },

  async exportCsv(params: OfficeExpenseSummaryParams): Promise<OfficeExpenseExportResult> {
    return downloadExport("/expenses/export", "csv", params);
  },

  async exportXlsx(params: OfficeExpenseSummaryParams): Promise<OfficeExpenseExportResult> {
    return downloadExport("/expenses/export-xlsx", "xlsx", params);
  },
};
