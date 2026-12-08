import type { ApiResponse } from "@/core/types/api.types";
import type { SupervisorBootstrap } from "@/workspaces/fields/supervisor/features/finance/types/supervisor-bootstrap.types";
import { api } from "@/core/api/http-client";

export const supervisorBootstrapApi = {
  async get(signal?: AbortSignal): Promise<SupervisorBootstrap> {
    const response = await api.get<ApiResponse<SupervisorBootstrap>>("/fields/supervisor/home", { signal });
    return response.data.data;
  },
};
