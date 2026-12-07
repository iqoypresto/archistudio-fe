import { SupervisorDrawingList } from "@/workspaces/fields/supervisor/features/projects/components/SupervisorDrawingList";

export const instant = false;

export default async function SupervisorProjectDrawingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <SupervisorDrawingList projectId={projectId} />;
}
