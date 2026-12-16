import type { Metadata } from "next";
import { SupervisorProjectContent } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorProjectContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Daftar Proyek",
};

export default function SupervisorProjectsPage() {
  return <SupervisorProjectContent />;
}
