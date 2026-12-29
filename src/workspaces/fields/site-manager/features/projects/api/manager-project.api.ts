import { api } from "@/core/api/http-client";
import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { SiteManagerBootstrap } from "../../home/types/site-manager-bootstrap.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";
export interface ManagedProject {
  id: string;
  code: string;
  name: string;
  status: string;
  areaCount: number;
  supervisorCount: number;
  unassignedSupervisorCount: number;
  areas: SiteManagerBootstrap["areas"];
  drawingCount?: number;
  commsCount?: number;
  clientName?: string | null;
  location?: string | null;
  operationalStartDate?: string | null;
  routineHolidays?: number[];
  routineHolidayLabels?: string[];
}
export type ManagedProjectSummary = Omit<ManagedProject, "areas">;
interface CommsFile { id: string; subject: string; attachmentStoredFileId: string | null; attachmentName: string | null; attachmentMime: string | null; attachmentBytes: number | null; attachmentUploadedAt: string | null; attachmentContentPath: string | null }
const base = "/fields/site-manager/projects";
export const managerProjectApi = {
  async list(page: number, signal?: AbortSignal) { return (await api.get<PaginatedResponse<ManagedProjectSummary>>(`${base}/managed`, { params: { page, pageSize: 20 }, signal })).data; },
  async detail(id: string, signal?: AbortSignal) { return (await api.get<ApiResponse<ManagedProject>>(`${base}/${id}/managed-summary`, { signal })).data.data; },
  async files(id: string, kind: "drawings" | "comms", direction: "INBOUND" | "OUTBOUND", search: string, signal?: AbortSignal): Promise<ProjectFilePreviewItem[]> {
    if (kind === "drawings") return (await api.get<ApiResponse<ProjectFilePreviewItem[]>>(`${base}/${id}/drawings`, { params: { search }, signal })).data.data;
    const rows = (await api.get<ApiResponse<CommsFile[]>>(`${base}/${id}/comms`, { params: { direction, search, attachmentsOnly: true }, signal })).data.data;
    return rows.filter(r => r.attachmentContentPath && r.attachmentStoredFileId).map(r => ({ id: r.attachmentStoredFileId!, fileName: r.attachmentName ?? r.subject,
      mimeType: r.attachmentMime ?? "application/octet-stream", sizeBytes: r.attachmentBytes ?? 0, uploadedAt: r.attachmentUploadedAt, contentPath: r.attachmentContentPath! }));
  },
};
