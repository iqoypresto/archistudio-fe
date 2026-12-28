import { QUERY_KEYS } from "@/core/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { areaApi } from "@/workspaces/office/features/projects/api/area.api";
import type { ApiSurface } from "@/core/api/api-surface";
import type {
  AssignSupervisorPayload,
  AssignSiteManagerPayload,
  CreateAreaPayload,
  UpdateAreaPayload,
} from "@/workspaces/office/features/projects/types/area.types";


export function useProjectAreasQuery(projectId: string, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.areas.project(surface, projectId),
    queryFn: () => areaApi.getAreasByProject(projectId, surface),
    enabled: Boolean(projectId),
  });
}

export function useAreaAssignmentsQuery(areaId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.areas.assignments(areaId),
    queryFn: () => (areaId ? areaApi.getAssignmentHistory(areaId) : []),
    enabled: Boolean(areaId),
  });
}

export function useCreateAreaMutation(projectId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAreaPayload) => areaApi.createArea(projectId, payload),
    onSuccess: () => {
      toast.success("Area baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.areas.projectBase });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menambahkan area.");
    },
  });
}

export function useUpdateAreaMutation(projectId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ areaId, payload }: { areaId: string; payload: UpdateAreaPayload }) =>
      areaApi.updateArea(areaId, payload),
    onSuccess: () => {
      toast.success("Data area berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.areas.projectBase });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal memperbarui data area.");
    },
  });
}

export function useAssignSupervisorMutation(
  projectId: string,
  onSuccessCallback?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      areaId,
      payload,
    }: {
      areaId: string;
      payload: AssignSupervisorPayload;
    }) => areaApi.assignSupervisor(areaId, payload),
    onSuccess: () => {
      toast.success("Supervisor berhasil ditugaskan.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.areas.projectBase });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.areas.assignmentsBase });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menugaskan supervisor.");
    },
  });
}

export function useAssignSiteManagerMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ areaId, payload }: { areaId: string; payload: AssignSiteManagerPayload }) => areaApi.assignSiteManager(areaId, payload),
    onSuccess: () => {
      toast.success("Site Manager berhasil ditugaskan ke area.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.areas.projectBase });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => toast.error(error.message || "Gagal menugaskan Site Manager."),
  });
}
