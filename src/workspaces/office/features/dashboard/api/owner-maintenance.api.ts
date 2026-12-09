import { api } from "@/core/api/http-client";

export const ownerMaintenanceApi = {
  async cleanup(signal: AbortSignal) {
    await api.post("/uploads/maintenance/cleanup", undefined, { signal, timeout: 30_000 });
  },
};
