import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
export interface ManagerContextInput { type: "WEEKLY" | "URGENT"; areaId: string; weekStart?: string; eventDate?: string }
interface Area { id: string; code: string; name: string; project: { id: string; code: string; name: string } }
export interface ManagerFormContext extends ManagerContextInput { area: Area; weekEnd?: string; periodLabel?: string | null; businessDate: string; canCreate: boolean; reportId: string | null; blockedReason: string | null }
export interface ManagerSessionStatus { status: "OPEN" | "FINALIZING" | "SUBMITTED" | "CANCELLED" | "EXPIRED"; reportId: string | null; files: { id: string }[] }
const base = "/fields/site-manager/reports";
export const managerSessionApi = {
  async context(input: ManagerContextInput, signal?: AbortSignal) {
    return (await api.get<ApiResponse<ManagerFormContext>>(`${base}/form-context`, { params: input, signal })).data.data;
  },
  async initialize(reportId: string, input: ManagerContextInput, signal?: AbortSignal) {
    return (await api.post<ApiResponse<{ sessionId: string; status: string }>>(`${base}/upload-sessions`, { reportId, ...input }, { signal })).data.data;
  },
  async status(id: string, signal?: AbortSignal) {
    return (await api.get<ApiResponse<ManagerSessionStatus>>(`${base}/upload-sessions/${id}/status`, { signal })).data.data;
  },
  async cancel(id: string) { await api.delete(`${base}/upload-sessions/${id}`); },
};
