export type SiteManagerReportType = "WEEKLY" | "URGENT";

export interface OfficeSiteManagerReportFilters {
  projectId?: string;
  type?: SiteManagerReportType;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface SiteManagerReportPhoto {
  storedFileId: string;
  contentPath: string;
  caption: string;
  position: number;
  uploadedAt?: string | null;
  storedFile?: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  };
}

export interface SiteManagerReportListItem {
  id: string;
  type: SiteManagerReportType;
  routineWeekStart?: string | null;
  routineWeekEnd?: string | null;
  eventDate?: string | null;
  periodLabel?: string | null;
  submittedAtLabel?: string;
  typeLabel?: string;
  statusLabel?: string;
  statusTone?: "urgent" | "late" | "on-time";
  late?: boolean;
  preview?: string;
  photoCount?: number;
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  submittedAt: string;
  project?: { id: string; code: string; name: string };
  area: {
    id: string;
    code: string;
    name: string;
    project: { id: string; code: string; name: string };
  };
  author?: { id: string; name: string };
  photos?: SiteManagerReportPhoto[];
}
