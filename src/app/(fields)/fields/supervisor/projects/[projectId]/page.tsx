import type { Metadata } from "next";
import { SupervisorProjectDetailContent } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorProjectDetailContent";

export const instant = false;

export const metadata: Metadata = {
  title: "Detail Proyek",
};

export default async function SupervisorProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <SupervisorProjectDetailContent projectId={projectId} />;
}
