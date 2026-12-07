import type { ApiResponse } from "@/core/types/api.types";
import type { SiteManagerBootstrap } from "@/workspaces/fields/site-manager/features/home/types/site-manager-bootstrap.types";
import { api } from "@/core/api/http-client";

export const siteManagerBootstrapApi = {
  async get(signal?: AbortSignal): Promise<SiteManagerBootstrap> {
    const response = await api.get<ApiResponse<SiteManagerBootstrap>>("/field/bootstrap", { signal });
    return response.data.data;
  },
};
