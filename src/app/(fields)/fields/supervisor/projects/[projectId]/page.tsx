import { SupervisorProjectDetailContent } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorProjectDetailContent";

export const instant = false;

export default async function SupervisorProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <SupervisorProjectDetailContent projectId={projectId} />;
}
