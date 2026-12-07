import type { AreaDailyStatusType } from "@/workspaces/office/features/dashboard/types/dashboard.types";

export function calculateOnTimePercentage(onTime: number, total: number): number {
  if (total <= 0) return 100;
  return Math.round((onTime / total) * 100);
}

export function resolveAreaStatusBadgeTone(
  status: AreaDailyStatusType,
): "success" | "warning" | "danger" | "muted" {
  if (status === "TERKIRIM") return "success";
  if (status === "TERLAMBAT" || status === "BELUM_DITUGASKAN") return "warning";
  if (status === "BELUM_LAPOR") return "danger";
  return "muted";
}
