import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { SupervisorAreaTaskStatus } from "../../reports/types/report-obligation.types";
export interface SupervisorHomeData {
  generatedAt: string;
  reportTasks: SupervisorAreaTaskStatus[];
  weeklySummary: { weekStart: string; weekEnd: string; completed: number; late: number; overdue: number };
}
export const supervisorHomeApi = {
  async get(signal?: AbortSignal): Promise<SupervisorHomeData> {
    return (await api.get<ApiResponse<SupervisorHomeData>>("/fields/supervisor/home", { signal })).data.data;
  },
};
