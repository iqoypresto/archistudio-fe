import { useQuery } from "@tanstack/react-query";
import { managerProjectApi } from "../api/manager-project.api";
export function useManagedProjects(page: number) { return useQuery({ queryKey: ["site-manager", "projects", page], queryFn: ({ signal }) => managerProjectApi.list(page, signal) }); }
export function useManagedProject(id: string) { return useQuery({ queryKey: ["site-manager", "project", id], queryFn: ({ signal }) => managerProjectApi.detail(id, signal), enabled: Boolean(id) }); }
export function useManagerProjectFiles(id: string, kind: "drawings" | "comms", direction: "INBOUND" | "OUTBOUND", search: string) {
  return useQuery({ queryKey: ["site-manager", "project-files", id, kind, direction, search], queryFn: ({ signal }) => managerProjectApi.files(id, kind, direction, search, signal), enabled: Boolean(id) });
}
