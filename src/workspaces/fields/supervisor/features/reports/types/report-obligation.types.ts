import type { PaginatedResponse } from "@/core/types/api.types";

export interface SupervisorAreaTaskStatus {
  areaId: string;
  areaCode: string;
  areaName: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  projectLocation: string;
  timezone: string;
  routineHolidays: number[];
  assignmentStartDate: string;
  assignmentEndDate: string | null;
  nextAllowedReportDate: string | null;
  wouldBeLate: boolean;
  pendingDates: string[];
  overdueDates: string[];
  todayDate: string;
  isTodayRestDay: boolean;
  isTodaySubmitted: boolean;
}

export type SupervisorReportWorkFilter = "ALL" | "LATE" | "MISSING";
export type SupervisorReportWorkStatus = "LATE" | "MISSING" | "READY";
export type SupervisorReportWorkAction = "VIEW_REPORT" | "CREATE_REPORT";

export interface SupervisorReportWorkItem {
  id: string;
  reportId: string | null;
  projectId: string;
  projectName: string;
  areaId: string;
  areaCode: string;
  areaName: string;
  reportDate: string;
  status: SupervisorReportWorkStatus;
  action: SupervisorReportWorkAction;
  canCreate: boolean;
  blockedReason: "PREVIOUS_REPORT_REQUIRED" | null;
  wouldBeLate: boolean;
}

export interface ListMyReportWorkItemsQuery {
  status: SupervisorReportWorkFilter;
  page: number;
  pageSize: number;
}

export type PaginatedSupervisorReportWorkItems = PaginatedResponse<SupervisorReportWorkItem>;
