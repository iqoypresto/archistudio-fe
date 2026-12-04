export type SiteManagerReportType = "WEEKLY" | "URGENT";

export interface SiteManagerReportObligation {
  area: { id: string; code: string; name: string; project: { id: string; code: string; name: string } };
  weekStart: string;
  deadlineAt: string;
  status: "DUE" | "SUBMITTED" | "LATE";
  reportId: string | null;
  submittedAt: string | null;
}

export interface SiteManagerReportListItem {
  id: string;
  type: SiteManagerReportType;
  routineWeekStart: string | null;
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  submittedAt: string;
  area: { id: string; code: string; name: string; project: { id: string; code: string; name: string } };
  author?: { id: string; name: string };
  photos?: Array<{ storedFileId: string; contentPath: string; caption: string; position: number }>;
}

export interface ListOfficeSiteManagerReportsQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  projectId?: string;
  areaId?: string;
  type?: SiteManagerReportType;
  dateFrom?: string;
  dateTo?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateSiteManagerReportPayload {
  reportId: string;
  areaId: string;
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  photos: Array<{ storedFileId: string; caption: string; position: number }>;
  weekStart?: string;
}
