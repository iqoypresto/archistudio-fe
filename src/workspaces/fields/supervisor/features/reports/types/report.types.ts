import type { PaginatedResponse } from "@/core/types/api.types";
import type { UserRole } from "@/core/types/auth.types";
import type { ProjectStatus } from "@/workspaces/fields/supervisor/features/projects/types/project.types";

export type ReportType = "WORK" | "NO_WORK";
type ReportStatus = "SUBMITTED";
export type WeatherType = "CERAH" | "BERAWAN" | "HUJAN";

export interface ReportPhotoInput {
  storedFileId: string;
  caption?: string | null;
  sortOrder: number;
  takenAt?: string | null;
}

export interface DailyReportPhotoDto {
  id: string;
  storedFileId: string;
  contentPath: string;
  caption: string | null;
  sortOrder: number;
  takenAt: string | null;
  uploadedAt: string | null;
}

export interface DailyReportListItem {
  archivedAt: string | null;
  id: string;
  reportNumber: string;
  reportDate: string;
  reportType: ReportType;
  status: ReportStatus;
  isLate: boolean;
  lateLabel: string | null;
  submittedAt: string | null;
  signedByName: string | null;
  signedByTitle: string | null;
  photoCount: number;
  area: { id: string; code: string; name: string };
  project: {
    id: string;
    code: string;
    name: string;
    timezone: string;
    status?: ProjectStatus;
    archivedAt?: string | null;
  };
  supervisor: { id: string; name: string; jobTitle: string; role?: UserRole };
}

export interface DailyReportDetail extends DailyReportListItem {
  progressText: string | null;
  obstaclesText: string | null;
  tomorrowPlanText: string | null;
  weather: WeatherType | null;
  workerCount: number | null;
  noWorkReason: string | null;
  locationText: string | null;
  photos: DailyReportPhotoDto[];
}

export interface ListReportsQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  projectId?: string;
  areaId?: string;
  supervisorId?: string;
  scope?: "own" | "team";
  archiveState?: "active" | "archived" | "all";
  reportDate?: string;
  dateFrom?: string;
  dateTo?: string;
  reportType?: ReportType;
  isLate?: boolean;
  sortBy?: "reportDate" | "createdAt" | "submittedAt";
  sortOrder?: "asc" | "desc";
}

export interface SubmitReportPayload {
  areaId: string;
  reportDate: string;
  reportType: ReportType;
  progressText?: string | null;
  obstaclesText?: string | null;
  tomorrowPlanText?: string | null;
  weather?: WeatherType | null;
  workerCount?: number | null;
  noWorkReason?: string | null;
  locationText?: string | null;
  photos?: ReportPhotoInput[];
}
interface ReportTabCounts {
  active: number;
  archived: number;
}
export type PaginatedReportsResponse = PaginatedResponse<DailyReportListItem> & {
  tabCounts?: ReportTabCounts;
};
