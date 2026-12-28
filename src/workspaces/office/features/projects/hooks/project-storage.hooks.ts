import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { projectApi } from "../api/project.api";
import { useAuthStore } from "@/core/auth/auth.store";
import type { ProjectStorageStatus } from "../types/project-storage.types";

function shouldTriggerStep(status: ProjectStorageStatus | undefined): boolean {
  if (!status || status.state !== "PREPARING") return false;
  if (status.jobStatus === "PENDING") return true;
  if (status.jobStatus !== "RETRY_WAIT") return false;
  if (!status.nextRetryAt) return true;
  const retryAt = new Date(status.nextRetryAt).getTime();
  return Number.isNaN(retryAt) || Date.now() >= retryAt;
}

export function useProjectStorageStatus(projectId: string) {
  const user = useAuthStore(state => state.user);
  const queryClient = useQueryClient();
  const enabled = user?.role === "OWNER" || user?.role === "ADMIN";
  const queryKey = ["project-storage", user?.id, projectId] as const;
  const inFlightRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => projectApi.getStorageStatus(projectId, signal),
    enabled: enabled && Boolean(projectId),
    retry: false,
    refetchInterval: current => !current.state.error && current.state.data?.state === "PREPARING" ? 2_000 : false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  useEffect(() => {
    cooldownUntilRef.current = 0;
  }, [projectId]);

  useEffect(() => {
    const status = query.data;
    if (!enabled || !projectId || query.isError || inFlightRef.current || Date.now() < cooldownUntilRef.current || !shouldTriggerStep(status)) return;
    const controller = new AbortController();
    inFlightRef.current = true;
    void projectApi.ensureStorage(projectId, controller.signal)
      .then(next => {
        if (controller.signal.aborted) return;
        if (next.progressed === false) cooldownUntilRef.current = Date.now() + 2_000;
        queryClient.setQueryData(["project-storage", user?.id, projectId], next);
      })
      .catch(() => {
        if (!controller.signal.aborted) cooldownUntilRef.current = Date.now() + 2_000;
      })
      .finally(() => { inFlightRef.current = false; });
    return () => {
      controller.abort();
      inFlightRef.current = false;
    };
  }, [enabled, projectId, query.data, query.isError, queryClient, user?.id]);

  return { ...query, enabled };
}
