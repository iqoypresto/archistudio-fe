import type { PaginatedResponse } from "@/core/types/api.types";

type ActiveProjectStatus = "PERSIAPAN" | "BERJALAN";
export type ProjectStatus = ActiveProjectStatus | "SELESAI";

interface ProjectStatusCounts {
  all: number;
  BERJALAN: number;
  PERSIAPAN: number;
}

export interface ProjectListItem {
  id: string;
  code: string;
  name: string;
  location: string;
  clientName: string;
  startDate: string;
  endDate: string | null;
  status: ProjectStatus;
  timezone: string;
  routineHolidays: number[];
  completedAt?: string | null;
  archivedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    areas: number;
    drawings?: number;
    commsEntries?: number;
    documents?: number;
  };
}

export interface PaginatedProjectsResponse extends PaginatedResponse<ProjectListItem> {
  statusCounts?: ProjectStatusCounts;
}

export interface ProjectAreaSummary {
  id: string;
  code: string;
  name: string;
}

export interface ProjectDetail extends ProjectListItem {
  areas: ProjectAreaSummary[];
}

export interface ProjectFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ActiveProjectStatus;
  sortBy?: "name" | "code" | "startDate" | "createdAt";
  sortOrder?: "asc" | "desc";
}
