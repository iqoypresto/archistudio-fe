import type { Metadata } from "next";
import { SupervisorHistoryContent } from "@/workspaces/fields/supervisor/features/reports/components/history/SupervisorHistoryContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Riwayat Laporan",
};

export default function SupervisorHistoryPage() {
  return <SupervisorHistoryContent />;
}
