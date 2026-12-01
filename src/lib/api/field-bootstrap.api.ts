import type { ApiResponse } from "@/types/api";
import type { FieldBootstrap } from "@/types/api/field-bootstrap.types";
import { api } from "./axios";

export const fieldBootstrapApi = {
  async get(signal?: AbortSignal): Promise<FieldBootstrap> {
    const response = await api.get<ApiResponse<FieldBootstrap>>("/field/bootstrap", { signal });
    return response.data.data;
  },
};
