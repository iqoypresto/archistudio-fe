import type { ListReportsQuery, OfficeReportStatusFilter, ReportType } from "@/types/api/report.types";

export const DEFAULT_OFFICE_REPORT_FILTERS: ListReportsQuery = {
  page: 1,
  pageSize: 20,
  sortBy: "reportDate",
  sortOrder: "desc",
};

const VALID_SORT_BY = new Set(["reportDate", "createdAt", "submittedAt"]);
const VALID_REPORT_TYPES = new Set<ReportType>(["WORK", "NO_WORK"]);
const VALID_STATUS_FILTERS = new Set<OfficeReportStatusFilter>([
  "REVISION_REQUESTED",
  "LATE",
  "ON_TIME",
]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function readParam(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key)?.trim();
  return value ? value : undefined;
}

export function parseOfficeReportSearchParams(params: URLSearchParams): ListReportsQuery {
  const pageRaw = Number(params.get("page"));
  const pageSizeRaw = Number(params.get("pageSize"));
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const pageSize = Number.isInteger(pageSizeRaw) && pageSizeRaw > 0 && pageSizeRaw <= 100 ? pageSizeRaw : 20;

  const search = readParam(params, "search")?.slice(0, 100);
  const projectId = readParam(params, "projectId");
  const areaId = projectId ? readParam(params, "areaId") : undefined;
  const dateFromRaw = readParam(params, "dateFrom");
  const dateToRaw = readParam(params, "dateTo");
  const dateFrom = dateFromRaw && DATE_RE.test(dateFromRaw) ? dateFromRaw : undefined;
  const dateTo = dateToRaw && DATE_RE.test(dateToRaw) ? dateToRaw : undefined;
  const typeRaw = readParam(params, "reportType") as ReportType | undefined;
  const reportType = typeRaw && VALID_REPORT_TYPES.has(typeRaw) ? typeRaw : undefined;
  const statusRaw = readParam(params, "statusFilter") as OfficeReportStatusFilter | undefined;
  const statusFilter = statusRaw && VALID_STATUS_FILTERS.has(statusRaw) ? statusRaw : undefined;
  const sortByRaw = readParam(params, "sortBy");
  const sortBy = (sortByRaw && VALID_SORT_BY.has(sortByRaw) ? sortByRaw : "reportDate") as ListReportsQuery["sortBy"];
  const sortOrder = readParam(params, "sortOrder") === "asc" ? "asc" : "desc";

  const query: ListReportsQuery = { page, pageSize, sortBy, sortOrder };
  if (search) query.search = search;
  if (projectId) query.projectId = projectId;
  if (areaId) query.areaId = areaId;
  if (dateFrom) query.dateFrom = dateFrom;
  if (dateTo) query.dateTo = dateTo;
  if (reportType) query.reportType = reportType;
  if (statusFilter) query.statusFilter = statusFilter;
  return query;
}

export function serializeOfficeReportQuery(filters: ListReportsQuery): string {
  const params = new URLSearchParams();
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  if (filters.pageSize && filters.pageSize !== 20) params.set("pageSize", String(filters.pageSize));
  if (filters.search) params.set("search", filters.search.slice(0, 100));
  if (filters.projectId) params.set("projectId", filters.projectId);
  if (filters.projectId && filters.areaId) params.set("areaId", filters.areaId);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.reportType) params.set("reportType", filters.reportType);
  if (filters.statusFilter && filters.statusFilter !== "ALL") params.set("statusFilter", filters.statusFilter);
  if (filters.sortBy && filters.sortBy !== "reportDate") params.set("sortBy", filters.sortBy);
  if (filters.sortOrder && filters.sortOrder !== "desc") params.set("sortOrder", filters.sortOrder);
  return params.toString();
}

export function hasActiveOfficeReportFilters(filters: ListReportsQuery): boolean {
  return Boolean(
    filters.search ||
    filters.projectId ||
    filters.areaId ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.reportType ||
    (filters.statusFilter && filters.statusFilter !== "ALL"),
  );
}
