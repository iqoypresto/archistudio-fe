export interface SiteManagerReportObligation {
  area: { id: string; code: string; name: string; project: { id: string; code: string; name: string } };
  weekStart: string;
  weekEnd: string;
  periodLabel: string;
  deadlineAt: string;
  deadlineLabel: string;
  submissionState: "MISSING" | "SUBMITTED";
  timeliness: "DUE" | "LATE" | "ON_TIME";
  statusTone: "submitted" | "late" | "due";
  statusLabel: string;
  actionLabel: string;
  canCreate: boolean;
  status: "DUE" | "SUBMITTED" | "LATE";
  reportId: string | null;
  submittedAt: string | null;
}

export interface SiteManagerReportListItem {
  id: string;
  type: "WEEKLY" | "URGENT";
  eventDate?: string | null;
  late?: boolean;
  preview?: string;
  photoCount?: number;
  routineWeekStart: string | null;
  routineWeekEnd: string | null;
  periodLabel: string | null;
  submittedAtLabel: string;
  typeLabel: string;
  statusLabel: string;
  statusTone: "urgent" | "late" | "on-time";
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  submittedAt: string;
  area: { id: string; code: string; name: string; project: { id: string; code: string; name: string } };
  author?: { id: string; name: string };
  photos?: Array<{ storedFileId: string; contentPath: string; caption: string; position: number; storedFile?: { fileName: string; mimeType: string; sizeBytes: number } }>;
}

export interface CreateSiteManagerReportPayload {
  sessionId: string;
  eventDate?: string;
  reportId: string;
  areaId: string;
  bodyBlocks: Array<{ type: "paragraph" | "bullet"; text: string }>;
  photos: Array<{ storedFileId: string; caption: string; position: number; storedFile?: { fileName: string; mimeType: string; sizeBytes: number } }>;
  weekStart?: string;
}

export interface ManagerObligations {
  items: SiteManagerReportObligation[];
  summary: { currentWeekMissing: number; overdueMissing: number; totalMissing: number };
  projects: { id: string; code: string; name: string }[];
  meta: import("@/core/types/api.types").PaginationMeta;
}
