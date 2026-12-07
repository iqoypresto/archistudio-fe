import { QUERY_KEYS } from "@/core/api/query-keys";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { projectApi } from "@/workspaces/fields/supervisor/features/projects/api/project.api";
import type { ApiSurface } from "@/core/api/api-surface";
import type {
  ArchiveFilterParams,
  CreateProjectPayload,
  ProjectFilterParams,
  ProjectListItem,
  RestoreProjectPayload,
  UpdateProjectPayload,
} from "@/workspaces/fields/supervisor/features/projects/types/project.types";


export function useProjectsQuery(params: ProjectFilterParams, options?: {
  enabled?: boolean;
  staleTime?: number;
  keepPreviousData?: boolean;
  surface?: ApiSurface;
}) {
  const surface = options?.surface ?? "office";
  return useQuery({
    queryKey: QUERY_KEYS.projects.list(surface, params),
    queryFn: ({ signal }) => projectApi.getProjects(params, surface, signal),
    enabled: options?.enabled ?? true,
    staleTime: options?.staleTime,
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
  });
}

export function useArchivedProjectsQuery(
  params?: ArchiveFilterParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.projects.archivedList("office", params ?? {}),
    queryFn: ({ signal }) => projectApi.getArchivedProjects(params, signal),
    enabled: options?.enabled ?? true,
  });
}

export function useProjectDetailQuery(id: string, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.projects.detail(surface, id),
    queryFn: () => projectApi.getProjectById(id, surface),
    enabled: Boolean(id),
  });
}

export function useCreateProjectMutation(
  onSuccessCallback?: (created: ProjectListItem) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectApi.createProject(payload),
    onSuccess: (created) => {
      toast.success("Project baru berhasil dibuat.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.(created);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal membuat project.");
    },
  });
}

export function useUpdateProjectMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProjectPayload }) =>
      projectApi.updateProject(id, payload),
    onSuccess: () => {
      toast.success("Data project berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal memperbarui data project.");
    },
  });
}

export function useCompleteProjectMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectApi.completeProject(id),
    onSuccess: () => {
      toast.success("Project ditandai selesai dan dimasukkan ke Archive.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menandai project selesai.");
    },
  });
}

export function useArchiveProjectMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectApi.archiveProject(id),
    onSuccess: () => {
      toast.success("Project berhasil diarsipkan ke halaman Archive.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal mengarsipkan project.");
    },
  });
}

export function useRestoreProjectMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RestoreProjectPayload }) =>
      projectApi.restoreProject(id, payload),
    onSuccess: () => {
      toast.success("Project berhasil dipulihkan ke daftar aktif.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal memulihkan project.");
    },
  });
}
