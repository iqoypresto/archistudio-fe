import type { ProjectStatus } from "@/workspaces/fields/supervisor/features/projects/types/project.types";

const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PERSIAPAN: "Persiapan",
  BERJALAN: "Berjalan",
  SELESAI: "Selesai",
};

export function projectStatusLabel(status: ProjectStatus): string {
  return PROJECT_STATUS_LABELS[status];
}
