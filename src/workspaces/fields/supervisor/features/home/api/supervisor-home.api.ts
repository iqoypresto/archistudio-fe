import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { SupervisorAreaTaskStatus } from "../../reports/types/report-obligation.types";
export interface SupervisorHomeData {
  generatedAt: string;
  reportTasks: SupervisorAreaTaskStatus[];
  assignmentSummary: { onTime: number; late: number; missing: number };
}
export const supervisorHomeApi = {
  async get(signal?: AbortSignal): Promise<SupervisorHomeData> {
    return (await api.get<ApiResponse<SupervisorHomeData>>("/fields/supervisor/home", { signal })).data.data;
  },
};
